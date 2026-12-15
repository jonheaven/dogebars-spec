// node reference/check.mjs           checks vectors.json against dogebar.mjs
// node reference/check.mjs --write   regenerates vectors.json (mines a few easy bars; ~a minute)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  HALLMARK_LEN,
  bitsFromTarget,
  classify,
  joinWork,
  makeStruckCast,
  mineBar,
  parseRefiner,
  parseWork,
  sha256Hex,
  splitWork,
  strikeFromHash,
  targetFromBits,
} from './dogebar.mjs';

const file = fileURLToPath(new URL('./vectors.json', import.meta.url));
const enc = new TextEncoder();
const toHex = (b) => Buffer.from(b).toString('hex');
const fromHex = (h) => new Uint8Array(Buffer.from(h, 'hex'));

const CAST = { txid: 'ab'.repeat(32), vout: 1 };
const OTHER = { txid: 'cd'.repeat(32), vout: 1 };
const WORK_ID = `${'ef'.repeat(32)}i0`;
const REF = 6_600_000;
const COMPLETION = REF + 3;

/** An easy reference target for each metal, so a vector mines in ~64 hashes. */
function easyBits(minAssay) {
  return bitsFromTarget(((1n << 250n) * minAssay) / 1_000_000_000_000n);
}

function build() {
  const v = { cast: [], struck: [], works: [], marks: [] };
  const bits = { C: easyBits(1n), B: easyBits(100_000n), S: easyBits(100_000_000n) };

  // Cast bars, one per metal, then the failure cases.
  const bars = {};
  for (const [metal, weight] of [['C', 1], ['B', 10], ['S', 1]]) {
    const body = mineBar({ weight, metal, cast: CAST, ref: REF, refTarget: targetFromBits(bits[metal]) });
    bars[metal] = body;
    const name = { C: 'copper', B: 'bronze', S: 'silver' }[metal];
    v.cast.push({ note: `${name} ${weight} kB`, body: toHex(body), cast: CAST, completion: COMPLETION, refBits: bits[metal], expectMetal: name });
  }
  // Silver claimed, but mined only against copper's easier target: not a bar.
  v.cast.push({ note: 'claims more than its work', body: toHex(bars.C).replace(toHex(enc.encode(' C ----')), toHex(enc.encode(' S ----'))), cast: CAST, completion: COMPLETION, refBits: bits.C, expectMetal: null });
  v.cast.push({ note: 'copy: names a coin it did not spend', body: toHex(bars.C), cast: OTHER, completion: COMPLETION, refBits: bits.C, expectMetal: null });
  v.cast.push({ note: 'reference block more than a day old', body: toHex(bars.C), cast: CAST, completion: REF + 1441, refBits: bits.C, expectMetal: null });
  const flipped = bars.C.slice();
  flipped[HALLMARK_LEN + 20] ^= 1;
  v.cast.push({ note: 'one art byte changed after mining', body: toHex(flipped), cast: CAST, completion: COMPLETION, refBits: bits.C, expectMetal: null });

  // Struck: luck = target / hash.
  const T = 1n << 220n;
  for (const [note, luck, expect] of [
    ['below gold', 9_999n, null],
    ['gold', 10_000n, 'gold'],
    ['platinum', 123_456n, 'platinum'],
    ['moon', 1_000_000n, 'moon'],
  ]) {
    v.struck.push({ note, target: T.toString(), hash: (T / luck).toString(), expect });
  }
  v.struckCast = {
    note: 'art for the gold bar of block 1,234,567, inscribed on its first koinu',
    body: toHex(makeStruckCast({ weight: 1, cast: CAST, block: 1_234_567, metal: 'gold' })),
    cast: CAST,
    completion: COMPLETION,
  };

  // A work with one 10 kB piece, minimum metal copper.
  const data = new Uint8Array(2000).fill(0x5a);
  const { manifest, fills } = splitWork(data, { name: 'test work', type: 'application/octet-stream' });
  const mBytes = enc.encode(JSON.stringify(manifest));
  v.works.push({ note: 'valid work', contentType: 'application/json', body: toHex(mBytes), valid: true });
  v.works.push({ note: 'wrong content type', contentType: 'text/plain', body: toHex(mBytes), valid: false });
  v.works.push({ note: 'weight 2 is not a weight', contentType: 'application/json', body: toHex(enc.encode(JSON.stringify({ ...manifest, pieces: [[2, manifest.pieces[0][1]]] }))), valid: false });
  const piece = mineBar({ kind: 'W', weight: manifest.pieces[0][0], metal: 'C', cast: CAST, ref: REF, refTarget: targetFromBits(bits.C), work: WORK_ID, piece: 0, fill: fills[0] });
  v.workPiece = { body: toHex(piece), cast: CAST, completion: COMPLETION, refBits: bits.C, work: WORK_ID, manifest: toHex(mBytes), dataSha256: sha256Hex(data) };

  // Mint marks.
  const REFINER = { p: 'dogebar', op: 'refiner', mark: 'DLOL', pay: 'D' + '1'.repeat(33), fee: '50000000' };
  const marked = mineBar({ weight: 1, metal: 'C', mark: 'DLOL', cast: CAST, ref: REF, refTarget: targetFromBits(bits.C) });
  v.refiner = toHex(enc.encode(JSON.stringify(REFINER)));
  v.marks.push({ note: 'paid the refiner', body: toHex(marked), paid: '50000000', refBits: bits.C, expectMark: 'DLOL' });
  v.marks.push({ note: 'underpaid: still a bar, mark not counted', body: toHex(marked), paid: '49999999', refBits: bits.C, expectMark: '----' });
  return v;
}

if (process.argv.includes('--write')) {
  writeFileSync(file, JSON.stringify(build(), null, 1) + '\n');
  console.log('wrote', file);
} else {
  const v = JSON.parse(readFileSync(file, 'utf8'));
  let fail = 0;
  let total = 0;
  const check = (ok, note) => {
    total++;
    if (!ok) {
      fail++;
      console.log('FAIL', note);
    }
  };
  const refAt = (bits) => (h) => (h === REF ? targetFromBits(bits) : null);

  for (const c of v.cast) {
    const got = classify({ body: fromHex(c.body), cast: c.cast, completion: c.completion, refTarget: refAt(c.refBits) });
    check((got?.metal ?? null) === c.expectMetal && (got === null || got.kind === 'cast'), `cast: ${c.note}`);
  }
  for (const s of v.struck) {
    check((strikeFromHash(BigInt(s.hash), BigInt(s.target))?.metal ?? null) === s.expect, `struck: ${s.note}`);
  }
  {
    const sc = v.struckCast;
    const args = { body: fromHex(sc.body), cast: sc.cast, completion: sc.completion, struckAt: (h) => (h === 1_234_567 ? { metal: 'gold', luck: 10_000n } : null) };
    check(classify({ ...args, onStruckKoinu: () => true })?.metal === 'gold', 'struck cast on the struck koinu');
    check(classify({ ...args, onStruckKoinu: () => false }) === null, 'struck cast on another koinu');
  }
  for (const w of v.works) check(Boolean(parseWork(fromHex(w.body), w.contentType)) === w.valid, `work: ${w.note}`);
  {
    const p = v.workPiece;
    const work = parseWork(fromHex(p.manifest), 'application/json');
    const got = classify({ body: fromHex(p.body), cast: p.cast, completion: p.completion, refTarget: refAt(p.refBits), getWork: (id) => (id === p.work ? work : null) });
    check(got?.kind === 'work' && got.piece === 0, 'work piece');
    const joined = joinWork(work, [fromHex(p.body).subarray(HALLMARK_LEN)]);
    check(joined.ok && sha256Hex(joined.bytes) === p.dataSha256, 'join work');
  }
  const ref = parseRefiner(fromHex(v.refiner), 'application/json');
  check(Boolean(ref), 'refiner registration');
  for (const m of v.marks) {
    const got = classify({
      body: fromHex(m.body),
      cast: CAST,
      completion: COMPLETION,
      refTarget: refAt(m.refBits),
      getRefiner: (mark) => (mark === ref?.mark ? ref : null),
      paidTo: (addr) => (addr === ref?.pay ? BigInt(m.paid) : 0n),
    });
    check(got?.mark === m.expectMark, `mark: ${m.note}`);
  }
  console.log(fail ? `${fail} of ${total} failed` : `all ${total} vectors pass`);
  process.exit(fail ? 1 : 0);
}
