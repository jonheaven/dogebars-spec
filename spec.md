# Doge Bars — Protocol Specification v0.1

**Status:** Launch Draft
**Chain:** Dogecoin mainnet
**Built on:** Dogecoin block headers, one `OP_RETURN` claim format (`0xD5`), Doginals for art
**Protocol fee:** none
**License:** CC0
**Name:** working name
**Story:** [README.md](README.md) · **Why each rule:** [DESIGN.md](DESIGN.md)

Dogecoin's proof of work strikes bars, and people melt DOGE for a chance to win them.

* **Strikes.** Every block's winning hash lands some random distance below its target. When it is
  at least 60, 1,440, 10,080, 525,600 or 1,123,200 times below, Dogecoin's own hour, day, week and
  year in blocks, and the 780 days between Mars launch windows, the block strikes a silver, gold,
  platinum, moon or Mars bar. Nobody can plan or fake it.
* **Melts.** Anyone may send a claim that destroys at least Ð 1. Each strike ends a round, and its
  own hash draws one claim from that round, weighted by DOGE melted. The bar lands on the winner's
  claim output, in their wallet.
* **Wild bars.** A strike with no claims (and every strike before launch) leaves its bar on the
  block's first koinu, with the miner.
* **Copper.** A melt that does not win is not wasted: it becomes copper ore on the prospector's
  address, and once there is Ð 100 of it, the prospector can forge it into a copper bar.

A bar is a single koinu. It moves the way an inscription does, and its holder may cast art onto it
as a Doginal so any explorer shows it. Any indexer, marketplace or wallet may honor bars.

## 1. Terms

* **Koinu (子):** 10⁻⁸ DOGE.
* **Target:** a block's target, from the compact `bits` in its header.
* **PoW hash:** `scrypt(header, header, N=1024, r=1, p=1, 32 bytes)` of the block's proof-of-work
  header, as 32 bytes and as a little-endian 256-bit number. The proof-of-work header is the
  block's own header, or for merge-mined (AuxPoW) blocks, from block 371,337, the parent block's
  header.
* **Chain order:** block height, then transaction position in the block.
* **`A`:** the activation height, from which claims count. TBD.
* **`C`:** the copper height, from which drawn rounds pay copper ore (§9). TBD, at least `A`; it may
  equal `A`.

## 2. The metals

At the 1,372 blocks a day Dogecoin made in December 2026:

| Metal | Block luck | About | Per year | Struck before launch (expected) |
| --- | --- | --- | --- | --- |
| Silver | 60 to 1,439 | 22 a day | ~8,000 | ~103,800 |
| Gold | 1,440 to 10,079 | 6 a week | ~300 | ~3,870 |
| Platinum | 10,080 to 525,599 | 1 a week | ~49 | ~632 |
| Moon | 525,600 to 1,123,199 | 1 every 2 years | ~0.5 | ~7 |
| Mars | 1,123,200 or more | 1 per Mars window (~2.2 years) | ~0.45 | ~6 |

Mars is the top metal: 1,123,200 blocks is 780 days of Dogecoin's minute clock, one synodic period
of Mars, the time between the windows when ships can launch from Earth to Mars. Copper is not struck. It is forged from the melt of claims that did not win (§9).

A valid block's PoW hash is uniform below its target, so the chance of luck at least `k` is exactly
`1/k` for every block. The "before launch" column is that expectation over the 6.5 million blocks
since December 2013. The real list comes from scanning the chain.

## 3. Strikes

For each block `h ≥ 1` with target `T` and PoW hash `P`, the **luck** is `floor(T / max(P, 1))`.
The block **strikes** the highest metal whose minimum luck it reaches (table above). A block with
luck below 60 strikes nothing.

Each strike makes one bar, named by its metal and block: "the gold bar of block 6,543,210".

## 4. Claims

A transaction is a **claim** when:

1. Exactly one of its outputs is an `OP_RETURN`, and that script is `OP_RETURN` followed by one
   push and nothing else: a direct push (`01`–`4b`) or `OP_PUSHDATA1` (`4c`). The pushed bytes,
   the **payload**, are at most 80 bytes and are one of:
   * `d5 01 <note>`: a plain claim;
   * `d5 02 <mark> <note>`: a claim naming a mint mark, where `<mark>` is 4 bytes of `[A-Z0-9]`
     (§8).

   The kind `d5 03` is a forge (§9), never a claim.
2. That `OP_RETURN` output's value is at least 子 100,000,000 (Ð 1). This value is the **melt**: an
   `OP_RETURN` output can never be spent, so the DOGE is destroyed.
3. Output 0, the **claim output**, is P2PKH or P2SH and holds at least 子 100,000.
4. It is not a coinbase transaction, and it is confirmed at height `A` or later.

The claim output belongs to the prospector. It is where a won bar lands.

**Notes.** A claim's `<note>` is the prospector's message: up to 78 bytes, or 74 with a mark, and it
may be empty. It is read as UTF-8; bytes that are not valid UTF-8 count as no note, and the claim
still stands. A note never affects the draw. A won bar carries its winning claim's note, its
**engraving**, and renderers SHOULD show it with the bar. Renderers MUST treat a note as plain text,
never markup, and SHOULD drop control, zero-width and bidirectional-override characters before
showing it, so an engraving cannot reorder or hide what a bar appears to say. A frontend MAY hide an
engraving it will not show; the engraving stays on chain. A claim is also an ordinary burn with a
message: boards that list `OP_RETURN` messages SHOULD show a claim's note rather than its first
bytes.

## 5. Rounds and the draw

Every strike at height `S ≥ A` ends a **round**. The round holds every claim confirmed at a height
`h` with `max(A, S′) ≤ h < S`, where `S′` is the height of the previous strike. So a claim enters the
first strike strictly after its block, and a claim in the striking block waits for the next one.

* **Draw.** Let `M` be the round's total melt in koinu and
  `x = (sha256d(PoW hash bytes ‖ S as LE32), read little-endian) mod M`. Order the round's claims in
  chain order and add up their melts; the winner is the first claim whose running total exceeds `x`.
  Each claim's chance is its melt divided by `M`.
* **Weight.** The bar's weight is `M`: the DOGE melted in its round.
* **Empty round.** With no claims, the bar is **wild** (§6).

The striking block's miner learns the draw only after finding the block, and can only change it by
throwing the block away.

## 6. Where a bar lives

A bar is one koinu, and its starting place is:

* **Won bars:** the first koinu of the winning claim's output 0.
* **Wild bars** (strikes before `A`, and empty rounds): the first koinu of the striking block's
  first coinbase output with a nonzero value.

From there it moves first in, first out through every transaction that spends it, exactly as a
Doginals inscription moves. An indexer that tracks inscription locations can track bars the same
way.

Wallets that know about bars SHOULD never spend a bar's koinu as a fee or into change, as with
inscriptions.

## 7. Casts

The holder of a bar may give it art that any Doginals explorer shows. An inscription is the
**cast** of a bar when:

1. Its body begins with the 27-byte hallmark `<!--DOGEBAR 1 X HHHHHHHH-->`, where `X` is the bar's
   metal (`S`, `G`, `P`, `M`, `R` for Mars, or `C` for copper) and `HHHHHHHH` its block height in lowercase hex (for
   copper, the height of its forge).
2. Its genesis transaction's input 0 carries the whole envelope (a single-transaction Doginal, so
   the body is at most about 1,390 bytes) and spends the outpoint holding the bar, with the bar at
   offset 0. A wallet gets the bar there by spending the bar's coin as input 0 of the commit, so
   the bar becomes the first koinu of the commit's P2SH output.
3. It is the first inscription meeting 1–2 for that bar, in chain order.

Input 0's first koinu becomes output 0's first koinu, so the inscription sits on the bar itself and
they move together from then on. After the hallmark the body is free; it SHOULD be SVG or HTML that
draws the bar, and it MAY recurse to other inscriptions (`/content/<id>`) instead of repeating them.
A won bar's art SHOULD show its engraving. Full bar art is larger than one transaction allows, so a
cast SHOULD recurse: a short HTML body that loads a renderer inscribed once and passes it the bar's
facts. The [reference site](README.md) does this; its renderer draws the art in `examples/`.

## 8. Mint marks

A site or wallet that sends claims for its users may register as a **refiner** with an inscription
of content type `application/json`:

```json
{ "p": "dogebar", "op": "refiner", "mark": "DLOL", "pay": "D…", "fee": "50000000" }
```

`mark` is 4 characters `[A-Z0-9]`, `pay` a Dogecoin mainnet address, `fee` a decimal string of
koinu (0 to 18 digits). The first valid registration of a mark at height `A` or later, in chain
order, owns it. The registration must be a single-transaction Doginal.

A claim's mark is **verified** when the claim's `OP_RETURN` names a refiner registered before the
claim, and the claim transaction's outputs pay that refiner's `pay` address at least `fee` koinu
in total. A won bar carries its claim's verified mark. A mark never affects the draw.

A mark's `fee` is a floor: a site may charge more in the same transaction, priced however it likes.
A fee of 0 lets any claim carry the mark.

## 9. Copper ore and forging

From height `C`, every round drawn at a strike `S ≥ C` pays **copper ore**: each claim in it that
did not win credits its melt, in koinu, as ore to the address of its claim output. The winning
claim earns none; its melt is already in the bar's weight. Ore is a number indexers keep per address.
It is not a token: it cannot be sent, and it leaves its address only by forging.

A transaction is a **forge** when:

1. Exactly one of its outputs is an `OP_RETURN` holding one push (as in §4) whose payload is
   `d5 03 <amount> <note>`: `<amount>` is 8 bytes, a little-endian count of koinu of ore, where 0
   means all of the address's ore; `<note>` is up to 70 bytes, read as a claim's note is. The
   `OP_RETURN` may carry any value, including 0.
2. Output 0 is P2PKH or P2SH and holds at least 子 100,000. Its address, the **forger**, holds at
   least the amount in ore (all of it, for 0), and that amount is at least 子 10,000,000,000 (Ð 100).
3. If output 0 is P2PKH, input 0 is that key's own spend: exactly two direct pushes `<sig> <pubkey>`,
   where the pubkey is 33 bytes (`02`/`03`) or 65 (`04`) and hashes to output 0's address, the
   signature is strict DER with S at most n/2 and hash type exactly `SIGHASH_ALL`, and it verifies
   for input 0 under the P2PKH script of that key.
4. It is not a coinbase transaction, and it is confirmed at height `C` or later.

A forge takes the amount from the forger's ore and makes a **copper bar** on the first koinu of its
output 0, with that amount as its weight and the note as its engraving. A transaction that fails any
rule is an ordinary transaction and takes nothing. Copper bars move and are cast like every bar (§6,
§7), and are named by their forge: "the copper bar of `<txid>`".

Ore and forges apply in chain order. The ore a strike pays is credited after its block's
transactions, so it can be forged from the next block on. A P2SH address cannot be proven from its
spend, so for P2SH only rule 2 holds the bar at home: anyone may forge P2SH ore, but the copper bar
always lands in the address that earned it.

## 10. What an indexer records

* **Strikes:** height, metal, luck.
* **Rounds:** claims, total melt, winner (or wild).
* **Bars:** metal, block, weight, verified mark, engraving, prospector (the address of the winning
  claim's output 0: who won the bar, which never changes as it is sold), current location (outpoint
  and offset), cast inscription if any.
* **Copper:** each address's ore (unforged, earned, forged), and each copper bar: forge
  transaction, weight, engraving, forger, current location, cast if any.

Strikes, rounds and draws are pure functions of the chain. Bar locations follow the same rules as
inscriptions. After a reorganization, recompute the affected strikes, rounds and locations.

## 11. Notes (informative)

* **Odds.** About one round an hour. A claim's chance is its share of that round's melt. Given a
  strike, its metal is silver, gold, platinum, moon or Mars with chance about 95.83%, 3.57%, 0.58%,
  0.0061% and 0.0053% (from `60 / minimum luck` for each metal and the one above it). Sites SHOULD
  show these odds and the prospector's current share before a claim is sent.
* **Fineness.** Renderers MAY stamp a struck bar with a fineness, read like bullion's: how deep its
  luck `L` went into its metal's band, from that metal's minimum `lo` to the next metal's `hi` (for
  Mars, `hi = 10 × lo`): `min(999.9, floor(10 × (900 + 100 × ln(L / lo) / ln(hi / lo))) / 10)`, in
  double precision. A 999.9 gold bar came within a hair of platinum. Fineness is the luck restated, not
  a rule: it never affects a claim, a draw or a bar. About 1 silver bar in 800 is 999.0 or finer, and 1
  in 7,500 is 999.9. Copper has no luck and no fineness.
* **Stamps.** Renderers MAY stamp each bar's element (Ag 47, Au 79, Pt 78; moon bars Fe·Ni 26·28,
  meteorite iron-nickel; Mars Fe 26; copper Cu 29) and, on moon and Mars bars, the astronomical
  symbols ☽ and ♂ (♂ is also alchemy's sign for iron).
* **Withholding.** A miner who finds a striking block learns its draw first. Throwing the block away
  (Ð 10,000 plus fees) does not redraw that bar: the strike is gone, and the round stays open for the
  next strike, which is almost always silver. Withholding cannot win a miner a gold, platinum, moon or Mars
  bar it lost; it only buys another draw at a later bar.
* **Finality.** A strike, its draw and its bar follow the striking block. If a reorganization
  removes that block, its bar goes with it and the round stays open. Wallets and markets SHOULD
  treat a bar as settled 6 blocks after its strike.
* **Timing gives no edge.** Nobody can predict which block strikes, so there is no moment to snipe
  and no speed race: a claim in any block of the round has the same odds per Ð. Claims in the
  striking block wait for the next round, so its miner cannot add a claim after seeing the hash.
* **Splitting gives no edge.** Ten claims of Ð 1 have the same chance as one claim of Ð 10, so
  sybils and bots gain nothing over a person with the same DOGE.
* **What the market does.** Each round is an open contest for one bar of unknown metal. Prospectors
  who value bars higher melt more, so over time a round's melt tends toward what its bar is worth to
  them. The melt is the market's price for new bars, paid to nobody.
* **Copper.** Ore is the melt itself, whenever it was sent and however it was split, so copper adds
  no timing or splitting edge and never changes the draw. It gives every claim an outcome: a bar, or
  ore toward one. Ore cannot be sent, so there is no ore market to game; only forged bars trade. A
  forge is one small transaction, however many claims made its ore, so copper adds nothing to the
  chain but the bars people choose to make.
* **Claims are small.** One ordinary transaction with an `OP_RETURN`: no inscription, nothing left
  on chain to clutter the Doginals space. Only bars get art, and only when their holders choose.
* **Wallets.** A wallet lists its coins (for example from a UTXO API) and asks an indexer which
  outpoints hold bars.
* **Building claims.** Wallets SHOULD fund claims from coins that carry no inscription or bar, so
  nothing else lands on the claim output's first koinu, and SHOULD keep the claim output unspent until
  its round ends. If it is spent first, the bar still follows its koinu (§6).
* **Standardness.** Dogecoin Core relays `OP_RETURN` outputs that carry a value; it is how provable
  burns are made. Mint sites SHOULD still test claims on regtest before launch.
* **Liquidity.** The protocol holds no money. Anyone may run standing bids for bars from their own
  DOGE (DESIGN.md §4).

## 12. Reference

`reference/dogebar.mjs` (no dependencies; Node's built-in scrypt) computes strikes, parses claims and
forges, runs the draw, credits ore, and makes and parses casts. `node reference/check.mjs` runs `reference/vectors.json`.
Example casts: [examples/](examples/).
