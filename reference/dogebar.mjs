// Doge Bars reference (spec.md). No dependencies. Node 18+ or any modern browser bundler.
import { createHash, randomBytes } from 'node:crypto';

export const SIZE_CLASSES = [1, 2, 4, 8, 16, 32, 64, 128, 256];
export const HALLMARK_LEN = 172;
export const NO_MARK = '----';
export const MAX_PIECES = 4096;
const ZERO64 = '0'.repeat(64);
const enc = new TextEncoder();
const dec = new TextDecoder('latin1');

const HALLMARK_RE =
  /^<!--DOGEBAR 1 (\d{3}) ([A-Z0-9]{4}|----) ([0-9a-f]{64}) ([0-9a-f]{4}) ([0-9a-f]{64}) ([0-9a-f]{4}) ([0-9a-f]{6})-->$/;

export function sha256Hex(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function fillLength(kB) {
  if (!SIZE_CLASSES.includes(kB)) throw new Error(`not a size class: ${kB}`);
  return kB * 1000 - HALLMARK_LEN;
}

function hex(n, width) {
  if (!Number.isInteger(n) || n < 0 || n >= 16 ** width) throw new Error(`does not fit ${width} hex digits: ${n}`);
  return n.toString(16).padStart(width, '0');
}

function txidHex(t) {
  if (!/^[0-9a-f]{64}$/.test(t)) throw new Error(`bad txid: ${t}`);
  return t;
}

/** The 172-byte hallmark (§2). Omit `work` for an open bar, `mark` for no mint mark. */
export function makeHallmark({ kB, cast, work = null, piece = 0, mark = NO_MARK }) {
  if (!SIZE_CLASSES.includes(kB)) throw new Error(`not a size class: ${kB}`);
  if (mark !== NO_MARK && !/^[A-Z0-9]{4}$/.test(mark)) throw new Error(`bad mint mark: ${mark}`);
  const [wTxid, wIndex] = work ? splitId(work) : [ZERO64, 0];
  const s =
    `<!--DOGEBAR 1 ${String(kB).padStart(3, '0')} ${mark} ${txidHex(cast.txid)} ${hex(cast.vout, 4)} ` +
    `${txidHex(wTxid)} ${hex(wIndex, 4)} ${hex(work ? piece : 0, 6)}-->`;
  if (s.length !== HALLMARK_LEN) throw new Error('hallmark length');
  return enc.encode(s);
}

/** Parse the hallmark at the start of `body`, or null. Does not check the body's size. */
export function parseHallmark(body) {
  if (!(body instanceof Uint8Array) || body.length < HALLMARK_LEN) return null;
  const m = dec.decode(body.subarray(0, HALLMARK_LEN)).match(HALLMARK_RE);
  if (!m) return null;
  const kB = Number(m[1]);
  if (!SIZE_CLASSES.includes(kB)) return null;
  const open = m[5] === ZERO64 && m[6] === '0000' && m[7] === '000000';
  return {
    kB,
    mark: m[2],
    cast: { txid: m[3], vout: parseInt(m[4], 16) },
    work: open ? null : `${m[5]}i${parseInt(m[6], 16)}`,
    piece: parseInt(m[7], 16),
  };
}

function splitId(id) {
  const m = /^([0-9a-f]{64})i(\d+)$/.exec(id);
  if (!m) throw new Error(`bad inscription id: ${id}`);
  return [m[1], Number(m[2])];
}

/**
 * Check a work inscription body (§4.1). Returns the work or null.
 * `contentType` must be application/json (parameters allowed).
 */
export function parseWork(body, contentType) {
  if (!/^application\/json(\s*;.*)?$/i.test(contentType ?? '')) return null;
  let w;
  try {
    w = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
  } catch {
    return null;
  }
  if (!w || typeof w !== 'object' || Array.isArray(w)) return null;
  if (w.p !== 'dogebar' || w.op !== 'work') return null;
  if (typeof w.name !== 'string' || [...w.name].length < 1 || [...w.name].length > 200) return null;
  if (typeof w.type !== 'string' || [...w.type].length > 100) return null;
  if (!Array.isArray(w.pieces) || w.pieces.length < 1 || w.pieces.length > MAX_PIECES) return null;
  let capacity = 0;
  for (const p of w.pieces) {
    if (!Array.isArray(p) || p.length !== 2) return null;
    if (!SIZE_CLASSES.includes(p[0]) || typeof p[1] !== 'string' || !/^[0-9a-f]{64}$/.test(p[1])) return null;
    capacity += fillLength(p[0]);
  }
  if (!Number.isSafeInteger(w.length) || w.length < 1 || w.length > capacity) return null;
  if (typeof w.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(w.sha256)) return null;
  return { name: w.name, type: w.type, length: w.length, sha256: w.sha256, pieces: w.pieces.map(([s, h]) => [s, h]) };
}

/**
 * Classify one inscription (§3, §4.3 rules 1–3, §5 marks).
 *   body: Uint8Array, cast: the inscription's real casting coin {txid, vout},
 *   getWork(id): the valid work completed before this inscription's genesis, or null,
 *   getRefiner(mark): the refiner registered before this inscription's genesis, or null,
 *   paidTo(address): koinu the genesis transaction's outputs pay to `address`.
 * Returns {kind:'open', kB, mark} | {kind:'work', kB, mark, work, piece} | null; `mark` is
 * '----' unless verified. Results are candidates: the indexer applies the first-wins rules
 * (one open bar per weight per slot of S blocks, one bar per work piece) by completion order.
 */
export function classify({ body, cast, getWork = () => null, getRefiner = () => null, paidTo = () => 0n }) {
  const h = parseHallmark(body);
  if (!h) return null;
  if (body.length !== h.kB * 1000) return null;
  if (h.cast.txid !== cast.txid || h.cast.vout !== cast.vout) return null;
  const mark = verifiedMark(h.mark, getRefiner, paidTo);
  if (!h.work) return { kind: 'open', kB: h.kB, mark };
  const work = getWork(h.work);
  if (!work || h.piece >= work.pieces.length) return null;
  const [kB, hash] = work.pieces[h.piece];
  if (kB !== h.kB) return null;
  if (sha256Hex(body.subarray(HALLMARK_LEN)) !== hash) return null;
  return { kind: 'work', kB: h.kB, mark, work: h.work, piece: h.piece };
}

function verifiedMark(mark, getRefiner, paidTo) {
  if (mark === NO_MARK) return NO_MARK;
  const ref = getRefiner(mark);
  if (!ref) return NO_MARK;
  return BigInt(paidTo(ref.pay)) >= ref.fee ? mark : NO_MARK;
}

/** Check a refiner registration body (§5.1). Returns { mark, pay, fee: bigint } or null. */
export function parseRefiner(body, contentType) {
  if (!/^application\/json(\s*;.*)?$/i.test(contentType ?? '')) return null;
  let r;
  try {
    r = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
  } catch {
    return null;
  }
  if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
  if (r.p !== 'dogebar' || r.op !== 'refiner') return null;
  if (typeof r.mark !== 'string' || !/^[A-Z0-9]{4}$/.test(r.mark)) return null;
  if (typeof r.pay !== 'string' || !/^[DA9][1-9A-HJ-NP-Za-km-z]{33}$/.test(r.pay)) return null;
  if (typeof r.fee !== 'string' || !/^(0|[1-9]\d{0,17})$/.test(r.fee)) return null;
  return { mark: r.mark, pay: r.pay, fee: BigInt(r.fee) };
}

// ---------------------------------------------------------------- makers

/**
 * An open bar body of exactly kB × 1000 bytes: hallmark + SVG gold bar, padded inside a comment.
 * `noise: true` pads with random base64 (no "--", so the comment stays valid).
 */
export function makeOpenBar({ kB, cast, noise = false, mark = NO_MARK }) {
  const hallmark = makeHallmark({ kB, cast, mark });
  const coin = `${cast.txid.slice(0, 8)}…${cast.txid.slice(-8)}:${cast.vout}`;
  const head =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d774"/>` +
    `<stop offset="1" stop-color="#b8860b"/></linearGradient></defs>` +
    `<rect width="200" height="120" fill="#111"/>` +
    `<path d="M40 30h120l20 60H20z" fill="url(#g)" stroke="#7a5a08" stroke-width="2"/>` +
    `<text x="100" y="68" font-family="monospace" font-size="18" text-anchor="middle" fill="#3b2a00">${kB} kB</text>` +
    `<text x="100" y="84" font-family="monospace" font-size="6" text-anchor="middle" fill="#3b2a00">${coin}</text>` +
    `<text x="100" y="108" font-family="monospace" font-size="7" text-anchor="middle" fill="#f7d774">DOGE BAR${mark === NO_MARK ? '' : ` · ${mark}`}</text>`;
  const tail = '</svg>';
  const open = '<!--';
  const close = '-->';
  const pad = fillLength(kB) - enc.encode(head).length - tail.length - open.length - close.length;
  if (pad < 0) throw new Error('SVG too large for this size');
  const filler = noise
    ? randomBytes(Math.ceil((pad * 3) / 4) + 3).toString('base64').replace(/=/g, '').slice(0, pad)
    : 'wow '.repeat(Math.ceil(pad / 4)).slice(0, pad);
  const body = new Uint8Array(kB * 1000);
  body.set(hallmark, 0);
  body.set(enc.encode(head + open + filler + close + tail), HALLMARK_LEN);
  return body;
}

/**
 * Split a file into a work (§4.2): 256 kB pieces, then the smallest size class that holds the rest.
 * Returns { manifest (object to inscribe as JSON), fills: Uint8Array[] }.
 */
export function splitWork(bytes, { name, type }) {
  const fills = [];
  const pieces = [];
  let off = 0;
  while (off < bytes.length) {
    const rest = bytes.length - off;
    const kB = rest >= fillLength(256) ? 256 : SIZE_CLASSES.find((s) => fillLength(s) >= rest);
    const fill = new Uint8Array(fillLength(kB));
    fill.set(bytes.subarray(off, off + fill.length));
    off += fill.length;
    fills.push(fill);
    pieces.push([kB, sha256Hex(fill)]);
  }
  if (pieces.length > MAX_PIECES) throw new Error('work too large');
  const manifest = { p: 'dogebar', op: 'work', name, type, length: bytes.length, sha256: sha256Hex(bytes), pieces };
  return { manifest, fills };
}

/** A work bar body for piece `piece`: hallmark + that piece's fill. */
export function makeWorkBar({ work, piece, kB, fill, cast, mark = NO_MARK }) {
  if (fill.length !== fillLength(kB)) throw new Error('fill length does not match the size class');
  const body = new Uint8Array(kB * 1000);
  body.set(makeHallmark({ kB, cast, work, piece, mark }), 0);
  body.set(fill, HALLMARK_LEN);
  return body;
}

/** Rejoin a complete work from its fills, truncate to `length`, and check `sha256`. */
export function joinWork(work, fills) {
  const all = new Uint8Array(fills.reduce((n, f) => n + f.length, 0));
  let o = 0;
  for (const f of fills) {
    all.set(f, o);
    o += f.length;
  }
  const whole = all.subarray(0, work.length);
  return { bytes: whole, ok: sha256Hex(whole) === work.sha256 };
}
