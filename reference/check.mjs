// node reference/check.mjs           checks vectors.json against dogebar.mjs
// node reference/check.mjs --write   regenerates vectors.json (deterministic)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  HALLMARK_LEN,
  classify,
  joinWork,
  makeHallmark,
  makeOpenBar,
  makeWorkBar,
  parseRefiner,
  parseWork,
  sha256Hex,
  splitWork,
} from './dogebar.mjs';

const file = fileURLToPath(new URL('./vectors.json', import.meta.url));
const enc = new TextEncoder();
const toHex = (b) => Buffer.from(b).toString('hex');
const fromHex = (h) => new Uint8Array(Buffer.from(h, 'hex'));

const CAST = { txid: 'ab'.repeat(32), vout: 1 };
const OTHER = { txid: 'cd'.repeat(32), vout: 1 };
const WORK_ID = `${'ef'.repeat(32)}i0`;

function build() {
  const v = { hallmarks: [], classify: [], works: [] };

  // Hallmarks
  v.hallmarks.push({
    note: 'open 1 kB',
    input: { kB: 1, cast: CAST },
    ascii: new TextDecoder().decode(makeHallmark({ kB: 1, cast: CAST })),
  });
  v.hallmarks.push({
    note: 'work piece 2 of work …i7, 256 kB, vout 0x1f',
    input: { kB: 256, cast: { txid: CAST.txid, vout: 31 }, work: `${'ef'.repeat(32)}i7`, piece: 2 },
    ascii: new TextDecoder().decode(
      makeHallmark({ kB: 256, cast: { txid: CAST.txid, vout: 31 }, work: `${'ef'.repeat(32)}i7`, piece: 2 }),
    ),
  });

  // A small work: 2,000 bytes of 0x5a fit one 4 kB piece (fill 4,000 - 172).
  const data = new Uint8Array(2000).fill(0x5a);
  const { manifest, fills } = splitWork(data, { name: 'test work', type: 'application/octet-stream' });
  const manifestBytes = enc.encode(JSON.stringify(manifest));
  v.works.push({ note: 'valid work', contentType: 'application/json', body: toHex(manifestBytes), valid: true });
  v.works.push({
    note: 'wrong content type',
    contentType: 'text/plain',
    body: toHex(manifestBytes),
    valid: false,
  });
  v.works.push({
    note: 'length above capacity',
    contentType: 'application/json',
    body: toHex(enc.encode(JSON.stringify({ ...manifest, length: 4000 - HALLMARK_LEN + 1 }))),
    valid: false,
  });
  v.works.push({
    note: 'size 3 is not a class',
    contentType: 'application/json',
    body: toHex(enc.encode(JSON.stringify({ ...manifest, pieces: [[3, manifest.pieces[0][1]]] }))),
    valid: false,
  });

  // Classification
  const open1 = makeOpenBar({ kB: 1, cast: CAST });
  const open8 = makeOpenBar({ kB: 8, cast: CAST });
  const piece = makeWorkBar({ work: WORK_ID, piece: 0, kB: manifest.pieces[0][0], fill: fills[0], cast: CAST });
  const tampered = piece.slice();
  tampered[HALLMARK_LEN + 10] ^= 1;
  const short = open1.subarray(0, 999);
  const cases = [
    ['open 1 kB bar', open1, CAST, { kind: 'open', kB: 1, mark: '----' }],
    ['open 8 kB bar', open8, CAST, { kind: 'open', kB: 8, mark: '----' }],
    ['copy: names a coin this inscription did not spend', open1, OTHER, null],
    ['999 bytes', short, CAST, null],
    ['work piece 0', piece, CAST, { kind: 'work', kB: manifest.pieces[0][0], mark: '----', work: WORK_ID, piece: 0 }],
    ['work piece with one flipped bit', tampered, CAST, null],
    ['no hallmark', new Uint8Array(1000).fill(0x20), CAST, null],
  ];
  for (const [note, body, cast, expect] of cases) {
    v.classify.push({ note, body: toHex(body), cast, works: { [WORK_ID]: toHex(manifestBytes) }, expect });
  }

  // Mint marks: refiner DLOL charges 0.5 DOGE to its address.
  const REF = { p: 'dogebar', op: 'refiner', mark: 'DLOL', pay: 'D' + '1'.repeat(33), fee: '50000000' };
  v.refiner = { body: toHex(enc.encode(JSON.stringify(REF))), contentType: 'application/json' };
  const marked = makeOpenBar({ kB: 2, cast: CAST, mark: 'DLOL' });
  v.marks = [
    { note: 'paid the refiner', body: toHex(marked), paid: '50000000', expect: { kind: 'open', kB: 2, mark: 'DLOL' } },
    { note: 'underpaid: still a bar, mark not counted', body: toHex(marked), paid: '49999999', expect: { kind: 'open', kB: 2, mark: '----' } },
  ];
  v.joinedWorkSha256 = sha256Hex(data);
  return v;
}

if (process.argv.includes('--write')) {
  writeFileSync(file, JSON.stringify(build(), null, 1) + '\n');
  console.log('wrote', file);
} else {
  const v = JSON.parse(readFileSync(file, 'utf8'));
  let fail = 0;
  const check = (ok, note) => {
    if (!ok) {
      fail++;
      console.log('FAIL', note);
    }
  };
  for (const h of v.hallmarks) {
    const got = new TextDecoder().decode(makeHallmark(h.input));
    check(got === h.ascii && got.length === HALLMARK_LEN, `hallmark: ${h.note}`);
  }
  for (const w of v.works) check(Boolean(parseWork(fromHex(w.body), w.contentType)) === w.valid, `work: ${w.note}`);
  for (const c of v.classify) {
    const works = Object.fromEntries(
      Object.entries(c.works).map(([id, hex]) => [id, parseWork(fromHex(hex), 'application/json')]),
    );
    const got = classify({ body: fromHex(c.body), cast: c.cast, getWork: (id) => works[id] ?? null });
    check(JSON.stringify(got) === JSON.stringify(c.expect), `classify: ${c.note}`);
  }
  const ref = parseRefiner(fromHex(v.refiner.body), v.refiner.contentType);
  check(Boolean(ref), 'refiner registration parses');
  for (const m of v.marks) {
    const got = classify({
      body: fromHex(m.body),
      cast: CAST,
      getRefiner: (mark) => (mark === ref?.mark ? ref : null),
      paidTo: (addr) => (addr === ref?.pay ? BigInt(m.paid) : 0n),
    });
    check(JSON.stringify(got) === JSON.stringify(m.expect), `mark: ${m.note}`);
  }
  // Rejoin the test work from its one piece.
  const piece = v.classify.find((c) => c.expect?.kind === 'work');
  const work = parseWork(fromHex(Object.values(piece.works)[0]), 'application/json');
  const joined = joinWork(work, [fromHex(piece.body).subarray(HALLMARK_LEN)]);
  check(joined.ok && sha256Hex(joined.bytes) === v.joinedWorkSha256, 'join work');
  const total = v.hallmarks.length + v.works.length + v.classify.length + v.marks.length + 2;
  console.log(fail ? `${fail} of ${total} failed` : `all ${total} vectors pass`);
  process.exit(fail ? 1 : 0);
}
