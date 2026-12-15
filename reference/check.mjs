// node reference/check.mjs           checks vectors.json against dogebar.mjs
// node reference/check.mjs --write   regenerates vectors.json (deterministic)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { claimScript, draw, fineness, forgeScript, makeCast, oreFromRound, parseCast, parseClaim, parseForge, parseRefiner, strikeFromHash } from './dogebar.mjs';

const file = fileURLToPath(new URL('./vectors.json', import.meta.url));
const toHex = (b) => Buffer.from(b).toString('hex');
const fromHex = (h) => new Uint8Array(Buffer.from(h, 'hex'));
const PKH = '76a914' + '11'.repeat(20) + '88ac';
const SH = 'a914' + '22'.repeat(20) + '87';
const D1 = 100_000_000n;

function build() {
  const v = { strikes: [], claims: [], draws: [], casts: [], forges: [], ore: [], fineness: [] };

  const T = 1n << 220n;
  for (const [note, luck, expect] of [
    ['luck 59: nothing', 59n, null],
    ['luck 60: silver', 60n, 'silver'],
    ['luck 1,439: silver', 1_439n, 'silver'],
    ['luck 1,440: gold', 1_440n, 'gold'],
    ['luck 10,080: platinum', 10_080n, 'platinum'],
    ['luck 525,599: platinum', 525_599n, 'platinum'],
    ['luck 525,600: moon', 525_600n, 'moon'],
    ['luck 1,123,199: moon', 1_123_199n, 'moon'],
    ['luck 1,123,200: Mars', 1_123_200n, 'mars'],
  ]) {
    v.strikes.push({ note, target: T.toString(), hash: (T / luck).toString(), expect });
  }
  v.strikes.push({ note: 'hash above target: not a valid block', target: '1000', hash: '1001', expect: null });

  const ok = (melt, script = claimScript(), out0 = PKH, out0v = 100_000n) => [
    { value: out0v.toString(), script: out0 },
    { value: melt.toString(), script },
  ];
  const longNote = 'w'.repeat(74);
  for (const [note, outputs, expect] of [
    ['melt Ð 1, no mark', ok(D1), { melt: D1.toString(), mark: '----', note: null }],
    ['melt Ð 25 with mark DLOL, P2SH claim output', ok(25n * D1, claimScript('DLOL'), SH), { melt: (25n * D1).toString(), mark: 'DLOL', note: null }],
    ['melt Ð 500 with a note', ok(500n * D1, claimScript('----', 'happy new year 🎆')), { melt: (500n * D1).toString(), mark: '----', note: 'happy new year 🎆' }],
    ['mark and a 74-byte note (OP_PUSHDATA1)', ok(D1, claimScript('DLOL', longNote)), { melt: D1.toString(), mark: 'DLOL', note: longNote }],
    ['note that is not UTF-8: claim stands, no note', ok(D1, '6a04d501ff00'), { melt: D1.toString(), mark: '----', note: null }],
    ['payload over 80 bytes', ok(D1, '6a4c51d501' + '77'.repeat(79)), null],
    ['OP_PUSHDATA1 length does not match', ok(D1, '6a4c05d501'), null],
    ['two pushes', ok(D1, '6a02d50101ff'), null],
    ['melt below Ð 1', ok(D1 - 1n), null],
    ['claim output below dust', ok(D1, claimScript(), PKH, 99_999n), null],
    ['claim output is not P2PKH or P2SH', ok(D1, claimScript(), '0014' + '33'.repeat(20)), null],
    ['lowercase mark', ok(D1, '6a06d502' + Buffer.from('dlol').toString('hex')), null],
    ['marked kind without a full mark', ok(D1, '6a04d502444c'), null],
    ['unknown kind', ok(D1, '6a02d504'), null],
    ['a forge is not a claim', ok(D1, forgeScript()), null],
    ['two OP_RETURN outputs', [...ok(D1), { value: '0', script: '6a02d501' }], null],
  ]) {
    v.claims.push({ note, outputs, expect });
  }

  const pow = toHex(new Uint8Array(32).fill(0x11));
  v.draws.push({ note: 'empty round: the miner keeps the bar', pow, height: 6_600_000, melts: [], expect: -1 });
  v.draws.push({ note: 'one claim always wins', pow, height: 6_600_000, melts: ['100000000'], expect: 0 });
  const melts = ['100000000', '2500000000', '700000000', '100000000', '1200000000'];
  const winner = draw({ pow: fromHex(pow), height: 6_600_000, claims: melts.map((m) => ({ melt: BigInt(m) })) });
  v.draws.push({ note: 'five claims, weighted by melt', pow, height: 6_600_000, melts, expect: winner });
  const winner2 = draw({ pow: fromHex(pow), height: 6_600_001, claims: melts.map((m) => ({ melt: BigInt(m) })) });
  v.draws.push({ note: 'same claims, next height', pow, height: 6_600_001, melts, expect: winner2 });

  const fo = (script, out0 = PKH, out0v = 100_000n) => [
    { value: out0v.toString(), script: out0 },
    { value: '0', script },
  ];
  for (const [note, outputs, expect] of [
    ['forge all ore, no note', fo(forgeScript()), { amount: '0', note: null }],
    ['forge Ð 100 of ore with a note, P2SH', fo(forgeScript(100n * D1, 'ding'), SH), { amount: (100n * D1).toString(), note: 'ding' }],
    ['forge with the longest note (70 bytes)', fo(forgeScript(0n, 'c'.repeat(70))), { amount: '0', note: 'c'.repeat(70) }],
    ['amount cut short', fo('6a09d503' + '00'.repeat(7)), null],
    ['a claim is not a forge', fo(claimScript()), null],
    ['forge output below dust', fo(forgeScript(), PKH, 99_999n), null],
  ]) {
    v.forges.push({ note, outputs, expect });
  }
  const round = [
    { address: 'DAaa', melt: '100000000' },
    { address: 'DBbb', melt: '2500000000' },
    { address: 'DAaa', melt: '700000000' },
  ];
  const ore = oreFromRound(round.map((c) => ({ ...c, melt: BigInt(c.melt) })), 1);
  v.ore.push({ note: 'losers keep their melt as ore; the winner (index 1) earns none', claims: round, winner: 1, expect: Object.fromEntries([...ore].map(([a, k]) => [a, k.toString()])) });

  for (const [note, luck] of [
    ['silver at its floor', 60n],
    ['silver one short of gold', 1_439n],
    ['gold at its floor', 1_440n],
    ['gold, luck 2,113', 2_113n],
    ['platinum, luck 18,402', 18_402n],
    ['moon, luck 731,904', 731_904n],
    ['Mars, luck 1,184,220', 1_184_220n],
    ['Mars at ten times its floor: capped', 11_232_000n],
    ['below silver: none', 59n],
  ]) {
    v.fineness.push({ note, luck: luck.toString(), expect: fineness(luck) });
  }

  for (const code of ['S', 'G', 'P', 'M', 'R', 'C']) {
    v.casts.push({ body: toHex(makeCast({ code, block: 6_543_210, weightKoinu: 4_200_000_000n })), expect: { code, block: 6_543_210 } });
  }
  v.casts.push({ body: toHex(new TextEncoder().encode('<!--DOGEBAR 1 X 0063d7ea--><svg/>')), expect: null });

  v.refiner = toHex(new TextEncoder().encode(JSON.stringify({ p: 'dogebar', op: 'refiner', mark: 'DLOL', pay: 'D' + '1'.repeat(33), fee: '50000000' })));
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
  for (const s of v.strikes) check((strikeFromHash(BigInt(s.hash), BigInt(s.target))?.metal ?? null) === s.expect, `strike: ${s.note}`);
  for (const c of v.claims) {
    const got = parseClaim(c.outputs.map((o) => ({ value: BigInt(o.value), script: o.script })));
    const norm = got && { melt: got.melt.toString(), mark: got.mark, note: got.note };
    check(JSON.stringify(norm) === JSON.stringify(c.expect), `claim: ${c.note}`);
  }
  for (const d of v.draws) {
    check(draw({ pow: fromHex(d.pow), height: d.height, claims: d.melts.map((m) => ({ melt: BigInt(m) })) }) === d.expect, `draw: ${d.note}`);
  }
  for (const f of v.forges) {
    const got = parseForge(f.outputs.map((o) => ({ value: BigInt(o.value), script: o.script })));
    const norm = got && { amount: got.amount.toString(), note: got.note };
    check(JSON.stringify(norm) === JSON.stringify(f.expect), `forge: ${f.note}`);
  }
  for (const o of v.ore) {
    const got = oreFromRound(o.claims.map((c) => ({ ...c, melt: BigInt(c.melt) })), o.winner);
    check(JSON.stringify(Object.fromEntries([...got].map(([a, k]) => [a, k.toString()]))) === JSON.stringify(o.expect), `ore: ${o.note}`);
  }
  for (const f of v.fineness) check(fineness(BigInt(f.luck)) === f.expect, `fineness: ${f.note}`);
  for (const c of v.casts) check(JSON.stringify(parseCast(fromHex(c.body))) === JSON.stringify(c.expect), `cast: ${c.expect?.code ?? 'bad'}`);
  check(parseRefiner(fromHex(v.refiner), 'application/json')?.mark === 'DLOL', 'refiner');
  console.log(fail ? `${fail} of ${total} failed` : `all ${total} vectors pass`);
  process.exit(fail ? 1 : 0);
}
