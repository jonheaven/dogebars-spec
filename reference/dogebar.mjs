// Doge Bars reference (spec.md). No dependencies: Node 18+ (node:crypto has SHA-256 and scrypt).
import { createHash, randomBytes, scryptSync } from 'node:crypto';

// ---------------------------------------------------------------- constants

/** Cast weights in kB (1 kB = 1,000 bytes). 1 kB is Dogecoin's fee unit, 100 kB its largest standard transaction. */
export const WEIGHTS = [1, 10, 100];
export const HALLMARK_LEN = 238;
/** The proof-of-work fields: hallmark bytes [183, 235). Everything else in the body is committed by K. */
export const POW_START = 183;
export const POW_END = 235;
/** A cast bar's reference block is at most this many blocks before its completion (one day). */
export const REF_WINDOW = 1440;
/** Koinu in a block reward since block 600,000 (Ð 10,000): the scale of an assay. */
export const BLOCK_REWARD_KOINU = 1_000_000_000_000n;
export const NO_MARK = '----';

/** Cast metals: the assay (koinu of mining work) a bar must reach. */
export const CAST_METALS = {
  C: { name: 'copper', minAssay: 1n }, // 子 1: a CPU, in a browser
  B: { name: 'bronze', minAssay: 100_000n }, // 子 100,000, the dust limit: a GPU
  S: { name: 'silver', minAssay: 100_000_000n }, // Ð 1: an ASIC
};

/** Struck metals: how far a block's proof of work beat its own target. */
export const STRUCK_METALS = [
  { name: 'moon', minLuck: 1_000_000n },
  { name: 'platinum', minLuck: 100_000n },
  { name: 'gold', minLuck: 10_000n },
];

const ZERO64 = '0'.repeat(64);
const enc = new TextEncoder();
const latin1 = new TextDecoder('latin1');

const HALLMARK_RE = new RegExp(
  '^<!--DOGEBAR 1 ([CWS]) (\\d{3}) ([CBS-]) ([A-Z0-9]{4}|----) ([0-9a-f]{64}) ([0-9a-f]{4}) ([0-9a-f]{8}) ' +
    '([0-9a-f]{64}) ([0-9a-f]{4}) ([0-9a-f]{6}) ([0-9a-f]{8}) ([0-9a-f]{8}) ([0-9a-f]{8}) ([0-9a-f]{8}) ([0-9a-f]{16})-->$',
);

// ---------------------------------------------------------------- hashing

export function sha256(b) {
  return new Uint8Array(createHash('sha256').update(b).digest());
}
export function sha256d(b) {
  return sha256(sha256(b));
}
export function sha256Hex(b) {
  return Buffer.from(sha256(b)).toString('hex');
}
/** Dogecoin's proof-of-work hash: scrypt(N=1024, r=1, p=1) of the 80-byte header, salted with itself. */
export function scryptPow(header80) {
  return new Uint8Array(scryptSync(header80, header80, 32, { N: 1024, r: 1, p: 1 }));
}
/** A hash read as Dogecoin reads it: a little-endian 256-bit number. */
export function hashToBig(h) {
  return BigInt('0x' + Buffer.from(h).reverse().toString('hex'));
}
function le32(n) {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n >>> 0, true);
  return b;
}
function cat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}
function fromHex(h) {
  return new Uint8Array(Buffer.from(h, 'hex'));
}

/** The compact `bits` of a block header as a target. */
export function targetFromBits(bits) {
  const exp = bits >>> 24;
  const mant = BigInt(bits & 0x007fffff);
  if (bits & 0x00800000) return 0n;
  return exp <= 3 ? mant >> BigInt(8 * (3 - exp)) : mant << BigInt(8 * (exp - 3));
}
/** Target → compact bits (rounds down, as Dogecoin Core does). */
export function bitsFromTarget(t) {
  let size = Math.ceil(t.toString(16).length / 2);
  let mant = size <= 3 ? Number(t << BigInt(8 * (3 - size))) : Number(t >> BigInt(8 * (size - 3)));
  if (mant & 0x00800000) {
    mant >>= 8;
    size += 1;
  }
  return ((size << 24) | mant) >>> 0;
}

// ---------------------------------------------------------------- struck bars (§3)

/**
 * The bar a block struck, if any. `powHeader` is the 80-byte header whose scrypt hash is the
 * block's proof of work: the block's own header, or for merge-mined (AuxPoW) blocks the parent
 * block's header. `bits` is the Dogecoin block's own target.
 * Returns { luck, metal } or null. luck = floor(target / hash).
 */
export function struck({ powHeader, bits }) {
  return strikeFromHash(hashToBig(scryptPow(powHeader)), targetFromBits(bits));
}

/** The same, from a proof-of-work hash (as a number) and the block's target. */
export function strikeFromHash(hash, target) {
  if (target === 0n || hash > target) return null;
  const luck = target / (hash === 0n ? 1n : hash);
  const tier = STRUCK_METALS.find((m) => luck >= m.minLuck);
  return tier ? { luck, metal: tier.name } : null;
}

// ---------------------------------------------------------------- hallmark (§4)

function hex(n, width) {
  if (!Number.isInteger(n) || n < 0 || n >= 16 ** width) throw new Error(`does not fit ${width} hex digits: ${n}`);
  return n.toString(16).padStart(width, '0');
}

/**
 * Build a hallmark. kind: 'C' cast, 'W' work piece, 'S' struck cast.
 * ref: reference height (C, W) or struck block height (S).
 * pow: { version, time, bits, nonce, extranonce(16 hex) } for C and W; zeros for S.
 */
export function makeHallmark({ kind, weight, metal, mark = NO_MARK, cast, ref, work = null, piece = 0, pow = null }) {
  if (!'CWS'.includes(kind) || kind.length !== 1) throw new Error('kind');
  if (!WEIGHTS.includes(weight)) throw new Error(`not a weight: ${weight}`);
  if (kind === 'S' ? metal !== '-' : !'CBS'.includes(metal)) throw new Error('metal');
  if (mark !== NO_MARK && !/^[A-Z0-9]{4}$/.test(mark)) throw new Error(`bad mark: ${mark}`);
  if (!/^[0-9a-f]{64}$/.test(cast.txid)) throw new Error('cast txid');
  let wTxid = ZERO64;
  let wIndex = 0;
  if (kind === 'W') {
    const m = /^([0-9a-f]{64})i(\d+)$/.exec(work ?? '');
    if (!m) throw new Error('work id');
    [wTxid, wIndex] = [m[1], Number(m[2])];
  }
  const p = kind === 'S' ? { version: 0, time: 0, bits: 0, nonce: 0, extranonce: '0'.repeat(16) } : pow ?? { version: 0, time: 0, bits: 0, nonce: 0, extranonce: '0'.repeat(16) };
  if (!/^[0-9a-f]{16}$/.test(p.extranonce)) throw new Error('extranonce');
  const s =
    `<!--DOGEBAR 1 ${kind} ${String(weight).padStart(3, '0')} ${metal} ${mark} ${cast.txid} ${hex(cast.vout, 4)} ${hex(ref, 8)} ` +
    `${wTxid} ${hex(wIndex, 4)} ${hex(kind === 'W' ? piece : 0, 6)} ` +
    `${hex(p.version, 8)} ${hex(p.time, 8)} ${hex(p.bits, 8)} ${hex(p.nonce, 8)} ${p.extranonce}-->`;
  if (s.length !== HALLMARK_LEN) throw new Error(`hallmark length ${s.length}`);
  return enc.encode(s);
}

export function parseHallmark(body) {
  if (!(body instanceof Uint8Array) || body.length < HALLMARK_LEN) return null;
  const m = latin1.decode(body.subarray(0, HALLMARK_LEN)).match(HALLMARK_RE);
  if (!m) return null;
  const weight = Number(m[2]);
  if (!WEIGHTS.includes(weight)) return null;
  const kind = m[1];
  const workZero = m[8] === ZERO64 && m[9] === '0000' && m[10] === '000000';
  const powZero = m[11] === '00000000' && m[12] === '00000000' && m[13] === '00000000' && m[14] === '00000000' && m[15] === '0'.repeat(16);
  if (kind === 'S' ? m[3] !== '-' || !workZero || !powZero : m[3] === '-') return null;
  if (kind === 'C' && !workZero) return null;
  if (kind === 'W' && workZero) return null;
  return {
    kind,
    weight,
    metal: m[3],
    mark: m[4],
    cast: { txid: m[5], vout: parseInt(m[6], 16) },
    ref: parseInt(m[7], 16),
    work: kind === 'W' ? `${m[8]}i${parseInt(m[9], 16)}` : null,
    piece: parseInt(m[10], 16),
    pow: {
      version: parseInt(m[11], 16),
      time: parseInt(m[12], 16),
      bits: parseInt(m[13], 16),
      nonce: parseInt(m[14], 16),
      extranonce: m[15],
    },
  };
}

export function fillLength(weight) {
  if (!WEIGHTS.includes(weight)) throw new Error(`not a weight: ${weight}`);
  return weight * 1000 - HALLMARK_LEN;
}

// ---------------------------------------------------------------- proof of work (§5)

/** K: commits to every byte of the body except the proof-of-work fields. */
export function commitment(body) {
  return sha256d(cat(body.subarray(0, POW_START), body.subarray(POW_END)));
}

/** prev: binds the work to the casting coin. */
export function castBinding(cast) {
  return sha256d(cat(fromHex(cast.txid).reverse(), le32(cast.vout)));
}

/** The 80-byte header a cast bar's work is done on. Same layout as a Dogecoin block header. */
export function barHeader(K, cast, pow) {
  const root = sha256d(cat(K, fromHex(pow.extranonce)));
  return cat(le32(pow.version), castBinding(cast), root, le32(pow.time), le32(pow.bits), le32(pow.nonce));
}

/** Assay in koinu: the bar's work as a share of a block's work at the reference height, × Ð 10,000. */
export function assayKoinu(hash, refTarget) {
  const h = hash === 0n ? 1n : hash;
  return (refTarget * BLOCK_REWARD_KOINU) / h;
}

// ---------------------------------------------------------------- classify (§3–§7)

/**
 * Classify one inscription. Inputs an indexer already has:
 *   body, cast (the inscription's real casting coin), completion (completion height),
 *   refTarget(h): target of block h from its header bits, or null,
 *   getWork(id), getRefiner(mark), paidTo(address) as before,
 *   struckAt(h): { metal, luck } if block h struck a bar, else null,
 *   onStruckKoinu(h): true when this inscription was made on block h's first koinu.
 * Returns a candidate { kind, weight, metal, mark, ... } or null. The indexer applies the
 * first-wins rules (one struck cast per block, one bar per work piece) in completion order.
 */
export function classify({
  body,
  cast,
  completion,
  refTarget = () => null,
  getWork = () => null,
  getRefiner = () => null,
  paidTo = () => 0n,
  struckAt = () => null,
  onStruckKoinu = () => false,
}) {
  const h = parseHallmark(body);
  if (!h) return null;
  if (body.length !== h.weight * 1000) return null;
  if (h.cast.txid !== cast.txid || h.cast.vout !== cast.vout) return null;
  const mark = verifiedMark(h.mark, getRefiner, paidTo);

  if (h.kind === 'S') {
    const s = struckAt(h.ref);
    if (!s || h.ref >= completion || !onStruckKoinu(h.ref)) return null;
    return { kind: 'struck', weight: h.weight, metal: s.metal, mark, block: h.ref };
  }

  if (!(h.ref < completion && completion - h.ref <= REF_WINDOW)) return null;
  const T = refTarget(h.ref);
  if (!T) return null;
  const hash = hashToBig(scryptPow(barHeader(commitment(body), h.cast, h.pow)));
  const assay = assayKoinu(hash, T);
  const metal = CAST_METALS[h.metal];
  if (assay < metal.minAssay) return null;

  if (h.kind === 'C') return { kind: 'cast', weight: h.weight, metal: metal.name, mark, assay };

  const work = getWork(h.work);
  if (!work || h.piece >= work.pieces.length) return null;
  const [w, pieceHash] = work.pieces[h.piece];
  if (w !== h.weight) return null;
  if (CAST_METALS[h.metal].minAssay < CAST_METALS[work.metal].minAssay) return null;
  if (sha256Hex(body.subarray(HALLMARK_LEN)) !== pieceHash) return null;
  return { kind: 'work', weight: h.weight, metal: metal.name, mark, assay, work: h.work, piece: h.piece };
}

function verifiedMark(mark, getRefiner, paidTo) {
  if (mark === NO_MARK) return NO_MARK;
  const ref = getRefiner(mark);
  if (!ref) return NO_MARK;
  return BigInt(paidTo(ref.pay)) >= ref.fee ? mark : NO_MARK;
}

// ---------------------------------------------------------------- works and refiners (§6, §7)

function json(body, contentType) {
  if (!/^application\/json(\s*;.*)?$/i.test(contentType ?? '')) return null;
  try {
    const v = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

export function parseWork(body, contentType) {
  const w = json(body, contentType);
  if (!w || w.p !== 'dogebar' || w.op !== 'work') return null;
  if (typeof w.name !== 'string' || [...w.name].length < 1 || [...w.name].length > 200) return null;
  if (typeof w.type !== 'string' || [...w.type].length > 100) return null;
  const metal = w.metal ?? 'C';
  if (!(metal in CAST_METALS)) return null;
  if (!Array.isArray(w.pieces) || w.pieces.length < 1 || w.pieces.length > 4096) return null;
  let capacity = 0;
  for (const p of w.pieces) {
    if (!Array.isArray(p) || p.length !== 2 || !WEIGHTS.includes(p[0])) return null;
    if (typeof p[1] !== 'string' || !/^[0-9a-f]{64}$/.test(p[1])) return null;
    capacity += fillLength(p[0]);
  }
  if (!Number.isSafeInteger(w.length) || w.length < 1 || w.length > capacity) return null;
  if (typeof w.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(w.sha256)) return null;
  return { name: w.name, type: w.type, metal, length: w.length, sha256: w.sha256, pieces: w.pieces.map(([a, b]) => [a, b]) };
}

export function parseRefiner(body, contentType) {
  const r = json(body, contentType);
  if (!r || r.p !== 'dogebar' || r.op !== 'refiner') return null;
  if (typeof r.mark !== 'string' || !/^[A-Z0-9]{4}$/.test(r.mark)) return null;
  if (typeof r.pay !== 'string' || !/^[DA9][1-9A-HJ-NP-Za-km-z]{33}$/.test(r.pay)) return null;
  if (typeof r.fee !== 'string' || !/^(0|[1-9]\d{0,17})$/.test(r.fee)) return null;
  return { mark: r.mark, pay: r.pay, fee: BigInt(r.fee) };
}

// ---------------------------------------------------------------- makers

const FINISH = {
  C: ['#f0a070', '#8a4a24', 'COPPER'],
  B: ['#e8b878', '#7a5328', 'BRONZE'],
  S: ['#f4f6f8', '#8d99a6', 'SILVER'],
  '-': ['#ffe58a', '#b8860b', 'GOLD'],
};

/** On-chain art: a bar in its metal's finish, stamped with weight, metal and mark. */
export function barSvg({ weight, metal, mark = NO_MARK, label = null }) {
  const [hi, lo, name] = FINISH[metal];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><defs><linearGradient id="g" x2="1" y2="1">` +
    `<stop stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient></defs>` +
    `<rect width="200" height="120" fill="#101010"/><path d="M40 30h120l20 60H20z" fill="url(#g)" stroke="${lo}"/>` +
    `<g font-family="monospace" text-anchor="middle" fill="#2a1a00"><text x="100" y="62" font-size="16">${weight} kB</text>` +
    `<text x="100" y="78" font-size="8">${label ?? name}${mark === NO_MARK ? '' : ' · ' + mark}</text></g>` +
    `<text x="100" y="108" font-family="monospace" font-size="8" text-anchor="middle" fill="${hi}">子 · DOGECOIN</text></svg>`
  );
}

/** Pad SVG to an exact fill length with a comment (no "--" inside). */
function padSvg(svg, length, noise) {
  const i = svg.lastIndexOf('</svg>');
  const pad = length - enc.encode(svg).length - 7;
  if (pad < 0) throw new Error('art too large for this weight');
  const filler = noise
    ? randomBytes(Math.ceil((pad * 3) / 4) + 3).toString('base64').replace(/=/g, '').slice(0, pad)
    : 'wow '.repeat(Math.ceil(pad / 4)).slice(0, pad);
  return enc.encode(svg.slice(0, i) + '<!--' + filler + '-->' + svg.slice(i));
}

/**
 * Mine a cast bar (or a work piece when `work` and `fill` are given): grind nonce and extranonce
 * until the assay reaches the metal. `refTarget` is the target of block `ref`. Slow by design.
 */
export function mineBar({ kind = 'C', weight, metal, mark = NO_MARK, cast, ref, refTarget, work = null, piece = 0, fill = null, noise = false, time = 0, maxTries = 1e7 }) {
  const body = new Uint8Array(weight * 1000);
  const art = fill ?? padSvg(barSvg({ weight, metal, mark }), fillLength(weight), noise);
  if (art.length !== fillLength(weight)) throw new Error('fill length');
  const pow = { version: 0x62617221, time, bits: bitsFromTarget(refTarget), nonce: 0, extranonce: '0'.repeat(16) };
  body.set(makeHallmark({ kind, weight, metal, mark, cast, ref, work, piece, pow }), 0);
  body.set(art, HALLMARK_LEN);
  const K = commitment(body);
  const need = CAST_METALS[metal].minAssay;
  for (let en = 0n, tries = 0; ; en++) {
    pow.extranonce = en.toString(16).padStart(16, '0');
    for (let nonce = 0; nonce <= 0xffffffff; nonce++, tries++) {
      if (tries >= maxTries) throw new Error('not found within maxTries');
      pow.nonce = nonce;
      const hash = hashToBig(scryptPow(barHeader(K, cast, pow)));
      if (assayKoinu(hash, refTarget) >= need) {
        body.set(makeHallmark({ kind, weight, metal, mark, cast, ref, work, piece, pow }), 0);
        return body;
      }
      if (nonce === 0xffffffff) break;
    }
  }
}

/** A struck cast: art for the bar a block struck, inscribed on that block's first koinu. */
export function makeStruckCast({ weight, cast, block, metal, mark = NO_MARK }) {
  const body = new Uint8Array(weight * 1000);
  body.set(makeHallmark({ kind: 'S', weight, metal: '-', mark, cast, ref: block }), 0);
  const label = `${metal.toUpperCase()} · BLOCK ${block.toLocaleString('en-US')}`;
  body.set(padSvg(barSvg({ weight, metal: '-', mark, label }), fillLength(weight), false), HALLMARK_LEN);
  return body;
}

/** Split a file into a work (§6): 100 kB pieces, then the smallest weight that holds the rest. */
export function splitWork(bytes, { name, type, metal = 'C' }) {
  const fills = [];
  const pieces = [];
  let off = 0;
  while (off < bytes.length) {
    const rest = bytes.length - off;
    const w = rest >= fillLength(100) ? 100 : WEIGHTS.find((x) => fillLength(x) >= rest);
    const fill = new Uint8Array(fillLength(w));
    fill.set(bytes.subarray(off, off + fill.length));
    off += fill.length;
    fills.push(fill);
    pieces.push([w, sha256Hex(fill)]);
  }
  return { manifest: { p: 'dogebar', op: 'work', name, type, metal, length: bytes.length, sha256: sha256Hex(bytes), pieces }, fills };
}

export function joinWork(work, fills) {
  const all = cat(...fills).subarray(0, work.length);
  return { bytes: all, ok: sha256Hex(all) === work.sha256 };
}
