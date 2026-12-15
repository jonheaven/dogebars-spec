// Doge Bars reference (spec.md). No dependencies: Node 18+ (node:crypto has SHA-256 and scrypt).
import { createHash, scryptSync } from 'node:crypto';

// ---------------------------------------------------------------- constants

/**
 * Struck metals by block luck, on Dogecoin's clock: an hour, a day, a week, a year of blocks, and
 * 780 days (one Mars synodic period, the gap between Earth–Mars launch windows).
 */
export const METALS = [
  { code: 'R', name: 'mars', minLuck: 1_123_200n }, // ~1 per Mars window
  { code: 'M', name: 'moon', minLuck: 525_600n }, //  ~1 every 2 years
  { code: 'P', name: 'platinum', minLuck: 10_080n }, // ~1 a week
  { code: 'G', name: 'gold', minLuck: 1_440n }, //     ~1 a day
  { code: 'S', name: 'silver', minLuck: 60n }, //      ~1 an hour
];
/** Protocol byte for prospecting claims (protocol-codes registry). */
export const CLAIM_CODE = 0xd5;
/** Second payload byte: a plain claim, or one naming a mint mark. */
export const KIND_PLAIN = 0x01;
export const KIND_MARKED = 0x02;
/** Forge: copper ore into a copper bar (§9). */
export const KIND_FORGE = 0x03;
/** Standard relay carries at most 80 bytes of `OP_RETURN` data. */
export const MAX_PAYLOAD = 80;
/** Least a claim may melt: Ð 1. */
export const MIN_MELT = 100_000_000n;
/** Least a claim output may hold: the dust limit, 子 100,000. */
export const MIN_CLAIM_OUTPUT = 100_000n;
export const NO_MARK = '----';
/** Least a forge may take: Ð 100 of ore. */
export const MIN_FORGE = 10_000_000_000n;

// ---------------------------------------------------------------- hashing

export function sha256(b) {
  return new Uint8Array(createHash('sha256').update(b).digest());
}
export function sha256d(b) {
  return sha256(sha256(b));
}
/** Dogecoin's proof-of-work hash: scrypt(N=1024, r=1, p=1) of the 80-byte header, salted with itself. */
export function scryptPow(header80) {
  return new Uint8Array(scryptSync(header80, header80, 32, { N: 1024, r: 1, p: 1 }));
}
/** A 32-byte hash read as Dogecoin reads it: a little-endian 256-bit number. */
export function hashToBig(h) {
  return BigInt('0x' + Buffer.from(h).reverse().toString('hex'));
}
export function targetFromBits(bits) {
  const exp = bits >>> 24;
  const mant = BigInt(bits & 0x007fffff);
  if (bits & 0x00800000) return 0n;
  return exp <= 3 ? mant >> BigInt(8 * (3 - exp)) : mant << BigInt(8 * (exp - 3));
}
function le32(n) {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n >>> 0, true);
  return b;
}

// ---------------------------------------------------------------- strikes (§3)

/** Luck and metal from a PoW hash (as a number) and the block's target. */
export function strikeFromHash(hash, target) {
  if (target === 0n || hash > target) return null;
  const luck = target / (hash === 0n ? 1n : hash);
  const m = METALS.find((x) => luck >= x.minLuck);
  return m ? { luck, metal: m.name, code: m.code } : null;
}

/**
 * The bar a block struck, if any. `powHeader` is the 80-byte header whose scrypt hash is the
 * block's proof of work: the block's own header, or the parent header for AuxPoW blocks.
 * `bits` is the Dogecoin block's own target. Also returns the PoW hash bytes for the draw.
 */
export function strike({ powHeader, bits }) {
  const pow = scryptPow(powHeader);
  const s = strikeFromHash(hashToBig(pow), targetFromBits(bits));
  return s ? { ...s, pow } : null;
}

// ---------------------------------------------------------------- claims (§4)

const P2PKH = /^76a914[0-9a-f]{40}88ac$/;
const P2SH = /^a914[0-9a-f]{40}87$/;

/**
 * A prospecting claim, or null. `outputs` is the transaction's outputs: [{ value: bigint koinu,
 * script: hex }]. Output 0 is the claim output (where a won bar lands); the one OP_RETURN output
 * carries the claim and its value is the melt.
 */
export function parseClaim(outputs) {
  if (!Array.isArray(outputs) || outputs.length < 2) return null;
  const nulls = outputs.filter((o) => o.script.startsWith('6a'));
  if (nulls.length !== 1) return null;
  const claimOut = outputs[0];
  if (!(P2PKH.test(claimOut.script) || P2SH.test(claimOut.script))) return null;
  if (claimOut.value < MIN_CLAIM_OUTPUT) return null;
  const payload = onePush(nulls[0].script);
  if (!payload || payload.length < 2 || payload.length > MAX_PAYLOAD || payload[0] !== CLAIM_CODE) return null;
  let mark;
  let rest;
  if (payload[1] === KIND_PLAIN) {
    mark = NO_MARK;
    rest = payload.subarray(2);
  } else if (payload[1] === KIND_MARKED) {
    if (payload.length < 6) return null;
    mark = Buffer.from(payload.subarray(2, 6)).toString('latin1');
    if (!/^[A-Z0-9]{4}$/.test(mark)) return null;
    rest = payload.subarray(6);
  } else return null;
  if (nulls[0].value < MIN_MELT) return null;
  return { melt: nulls[0].value, mark, note: readNote(rest) };
}

/**
 * A forge request (§9), or null: { amount (bigint koinu of ore, 0n = all), note }. Whether the
 * address has that ore, and (P2PKH) whether input 0 is its signed spend, is the indexer's check.
 */
export function parseForge(outputs) {
  if (!Array.isArray(outputs) || outputs.length < 2) return null;
  const nulls = outputs.filter((o) => o.script.startsWith('6a'));
  if (nulls.length !== 1) return null;
  const out0 = outputs[0];
  if (!(P2PKH.test(out0.script) || P2SH.test(out0.script)) || out0.value < MIN_CLAIM_OUTPUT) return null;
  const payload = onePush(nulls[0].script);
  if (!payload || payload.length < 10 || payload.length > MAX_PAYLOAD) return null;
  if (payload[0] !== CLAIM_CODE || payload[1] !== KIND_FORGE) return null;
  const amount = Buffer.from(payload.subarray(2, 10)).readBigUInt64LE();
  return { amount, note: readNote(payload.subarray(10)) };
}

/** The OP_RETURN script for a forge of `amount` koinu of ore (0n = all), with an optional note. */
export function forgeScript(amount = 0n, note = '') {
  const amt = Buffer.alloc(8);
  amt.writeBigUInt64LE(amount);
  const payload = [CLAIM_CODE, KIND_FORGE, ...amt, ...new TextEncoder().encode(note)];
  if (payload.length > MAX_PAYLOAD) throw new Error('note too long');
  const push = payload.length <= 0x4b ? [payload.length] : [0x4c, payload.length];
  return Buffer.from([0x6a, ...push, ...payload]).toString('hex');
}

/**
 * Copper ore after one round (§9): every claim but the winner credits its melt to its claim
 * output's address. `claims` are [{ address, melt }], `winner` the draw's index. Returns a Map.
 */
export function oreFromRound(claims, winner, ore = new Map()) {
  claims.forEach((c, i) => {
    if (i !== winner) ore.set(c.address, (ore.get(c.address) ?? 0n) + c.melt);
  });
  return ore;
}

/** The data of an `OP_RETURN` script holding exactly one direct or `OP_PUSHDATA1` push, else null. */
function onePush(scriptHex) {
  const s = Buffer.from(scriptHex, 'hex');
  if (s.length < 2 || s[0] !== 0x6a) return null;
  let at = 1;
  let len = s[at++];
  if (len === 0x4c) {
    if (s.length < 3) return null;
    len = s[at++];
  } else if (len < 0x01 || len > 0x4b) return null;
  if (s.length !== at + len) return null;
  return new Uint8Array(s.subarray(at));
}

/** A note is UTF-8 text; empty or invalid bytes mean no note. */
function readNote(bytes) {
  if (!bytes.length) return null;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** The OP_RETURN script for a claim, with an optional mark and note. */
export function claimScript(mark = NO_MARK, note = '') {
  const head = mark === NO_MARK ? [CLAIM_CODE, KIND_PLAIN] : [CLAIM_CODE, KIND_MARKED];
  if (mark !== NO_MARK && !/^[A-Z0-9]{4}$/.test(mark)) throw new Error('bad mark');
  const markBytes = mark === NO_MARK ? [] : [...Buffer.from(mark, 'latin1')];
  const payload = [...head, ...markBytes, ...new TextEncoder().encode(note)];
  if (payload.length > MAX_PAYLOAD) throw new Error('note too long');
  const push = payload.length <= 0x4b ? [payload.length] : [0x4c, payload.length];
  return Buffer.from([0x6a, ...push, ...payload]).toString('hex');
}

// ---------------------------------------------------------------- the draw (§5)

/**
 * The winning claim of a round. `claims` are the round's claims in chain order, each with `melt`
 * (bigint). `pow` is the striking block's PoW hash (32 bytes as scrypt returned them), `height`
 * its height. Returns the winner's index, or -1 for an empty round (the bar stays with the miner).
 */
export function draw({ pow, height, claims }) {
  const total = claims.reduce((s, c) => s + c.melt, 0n);
  if (total === 0n) return -1;
  const seed = sha256d(new Uint8Array([...pow, ...le32(height)]));
  const x = hashToBig(seed) % total;
  let acc = 0n;
  for (let i = 0; i < claims.length; i++) {
    acc += claims[i].melt;
    if (x < acc) return i;
  }
  return claims.length - 1;
}

// ---------------------------------------------------------------- fineness (§11, informative)

/**
 * Fineness of a struck bar: how deep its luck went into its metal's band, 900.0 to 999.9.
 * `luck` is a bigint (or number); returns null for luck below silver.
 */
export function fineness(luck) {
  const l = Number(luck);
  const asc = METALS.slice().reverse(); // silver first
  const i = asc.findLastIndex((m) => l >= Number(m.minLuck));
  if (i < 0) return null;
  const lo = Number(asc[i].minLuck);
  const hi = i + 1 < asc.length ? Number(asc[i + 1].minLuck) : lo * 10;
  const t = Math.min(1, Math.log(l / lo) / Math.log(hi / lo));
  return Math.min(999.9, Math.floor(10 * (900 + 100 * t)) / 10);
}

// ---------------------------------------------------------------- casts (§7)

const CAST_RE = /^<!--DOGEBAR 1 ([SGPMRC]) ([0-9a-f]{8})-->/;
export const CAST_HALLMARK_LEN = 27;

/** The hallmark at the start of a cast's body: { metal code, block } or null. */
export function parseCast(body) {
  if (!(body instanceof Uint8Array) || body.length < CAST_HALLMARK_LEN) return null;
  const m = new TextDecoder('latin1').decode(body.subarray(0, CAST_HALLMARK_LEN)).match(CAST_RE);
  return m ? { code: m[1], block: parseInt(m[2], 16) } : null;
}

const FINISH = {
  S: ['#f4f6f8', '#8d99a6', 'SILVER'],
  G: ['#ffe58a', '#b8860b', 'GOLD'],
  P: ['#eef2f6', '#7d8a99', 'PLATINUM'],
  M: ['#fff7d6', '#6b6fd8', 'MOON'],
  R: ['#ffb38a', '#7a2410', 'MARS'],
  C: ['#ffd9c0', '#8a4526', 'COPPER'],
};

/** A cast's body: hallmark + on-chain SVG art in the metal's finish. */
export function makeCast({ code, block, weightKoinu = null, mark = NO_MARK }) {
  const [hi, lo, name] = FINISH[code];
  const weight = weightKoinu == null ? '' : `Ð ${(Number(weightKoinu) / 1e8).toLocaleString('en-US', { maximumFractionDigits: 2 })} MELTED`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><defs><linearGradient id="g" x2="1" y2="1">` +
    `<stop stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient></defs>` +
    `<rect width="200" height="120" fill="#0d0d12"/><path d="M40 28h120l20 62H20z" fill="url(#g)" stroke="${lo}"/>` +
    `<g font-family="monospace" text-anchor="middle" fill="#1c1400"><text x="100" y="56" font-size="13">${name}</text>` +
    `<text x="100" y="70" font-size="8">BLOCK ${block.toLocaleString('en-US')}</text>` +
    `<text x="100" y="82" font-size="6">${weight}${mark === NO_MARK ? '' : (weight ? ' · ' : '') + mark}</text></g>` +
    `<text x="100" y="108" font-family="monospace" font-size="8" text-anchor="middle" fill="${hi}">子 · STRUCK BY DOGECOIN</text></svg>`;
  return new TextEncoder().encode(`<!--DOGEBAR 1 ${code} ${block.toString(16).padStart(8, '0')}-->` + svg);
}

// ---------------------------------------------------------------- refiners (§8)

export function parseRefiner(body, contentType) {
  if (!/^application\/json(\s*;.*)?$/i.test(contentType ?? '')) return null;
  let r;
  try {
    r = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
  } catch {
    return null;
  }
  if (!r || typeof r !== 'object' || Array.isArray(r) || r.p !== 'dogebar' || r.op !== 'refiner') return null;
  if (typeof r.mark !== 'string' || !/^[A-Z0-9]{4}$/.test(r.mark)) return null;
  if (typeof r.pay !== 'string' || !/^[DA9][1-9A-HJ-NP-Za-km-z]{33}$/.test(r.pay)) return null;
  if (typeof r.fee !== 'string' || !/^(0|[1-9]\d{0,17})$/.test(r.fee)) return null;
  return { mark: r.mark, pay: r.pay, fee: BigInt(r.fee) };
}
