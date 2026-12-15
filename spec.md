# Doge Bars — Protocol Specification v0.1

**Status:** Launch Draft
**Chain:** Dogecoin mainnet
**Built on:** Doginals inscriptions (no new transaction format)
**Protocol fee:** none
**License:** CC0
**Name:** working name; the hallmark magic changes with it before launch
**Why it exists:** [README.md](README.md)

A Doge Bar is a Doginal of an exact, standard weight: a bar of Dogecoin blockspace. **An open bar
of weight S kB can be minted once every S blocks**: a 1 kB bar every block, a 256 kB bar every 256
blocks. Bars issue like DOGE itself, a fixed amount per block forever. Heavier bars are rarer, every
weight adds the same 1 kB per block on average, and a slot nobody fills never comes back.

Anyone may cast a bar from any site or wallet. Any indexer or marketplace may honor bars. Sites
that mint may register a **mint mark**, an unforgeable stamp that proves where a bar was made.
Validity depends only on an inscription's bytes and the transaction that started it, which every
Doginals indexer already has. Ownership and transfers are ordinary Doginals.

There are two kinds:

* **Open bars:** one per weight per slot of S blocks. Fill and art are free.
* **Work bars:** numbered pieces of a published work, for example the Dogecoin Core source tree.
  Each piece exists once.

## 1. Terms

* **Body:** the inscription's content bytes, all chunks joined, excluding the content type.
* **Genesis transaction:** the transaction named by the inscription id `<txid>i<n>`.
* **Casting coin:** the outpoint spent by the genesis-transaction input whose scriptSig carries
  this inscription's envelope. It is known before the genesis transaction is signed and can be
  spent only once.
* **Completion:** the transaction carrying the body's last chunk: the genesis transaction itself,
  or the last continuation of a chained Doginal. **Completion order** is block height, then
  transaction position in the block, then envelope index.
* **Weights:** `S ∈ {1, 2, 4, 8, 16, 32, 64, 128, 256}` kB. 1 kB is 1,000 bytes.
* **Heights:** `A₀`, when work and refiner registrations start to count, and `A`, when bars start
  to count, `A₀ ≤ A`. Both TBD, agreed between the launch indexers before publication.

## 2. The hallmark

Every bar's body MUST begin with a hallmark of exactly **172 ASCII bytes**:

```
<!--DOGEBAR 1 SSS MMMM CCCC…64…CCCC VVVV WWWW…64…WWWW IIII PPPPPP-->
```

Fields are separated by one space (0x20). Hex is lowercase. No other bytes, no newline.

| Field | Width | Meaning |
| --- | --- | --- |
| `DOGEBAR` | 7 | magic |
| `1` | 1 | hallmark version |
| `SSS` | 3 | weight in kB, decimal, zero-padded (`001`…`256`) |
| `MMMM` | 4 | mint mark `[A-Z0-9]{4}`, or `----` for none (§5) |
| `C…` | 64 | casting coin txid, hex in the usual display order |
| `VVVV` | 4 | casting coin vout, hex, zero-padded |
| `W…` | 64 | work: txid of the work's inscription id, or 64 `0`s for an open bar |
| `IIII` | 4 | work: index `n` of the work's inscription id, hex; `0000` for an open bar |
| `PPPPPP` | 6 | piece number within the work, hex, from `000000`; `000000` for an open bar |

The hallmark is an HTML/XML comment, so a bar whose remaining body is SVG or HTML still renders.
The bytes after the hallmark are the **fill**.

## 3. Open bars

An inscription is a **candidate open bar** of weight `S` when:

1. Its body is exactly `S × 1000` bytes and `S` is a weight.
2. The body begins with a well-formed hallmark whose `SSS` equals `S`.
3. The hallmark's casting coin (`C`, `V`) equals the inscription's casting coin.
4. The work fields are all zero.
5. Its completion is at height `A` or later.

The **slot** of a candidate is `S × floor(h / S)`, where `h` is its completion height: one block for
1 kB bars, 256 blocks (about four hours) for 256 kB bars. A candidate is an **open bar** when it is
the first candidate of weight `S` in its slot, in completion order. Every other candidate is a plain
inscription.

So every open bar is named by its weight and slot: "the 1 kB bar of block 6,543,210", "the 256 kB
bar of 6,543,104". Rule 3 stops copies: a body inscribed again names a coin the new inscription did
not spend.

Issuance per weight is at most 1,440 / S bars a day. Open bars of all weights together add at most
9 kB per block on average to the chain.

## 4. Works

### 4.1 Publishing a work

A work is an inscription with content type `application/json`, completed at height `A₀` or later,
whose body is one JSON object:

```json
{
  "p": "dogebar",
  "op": "work",
  "name": "Dogecoin Core 1.14.9 source",
  "type": "application/gzip",
  "length": 4718230,
  "sha256": "<64 hex: SHA-256 of the whole work>",
  "pieces": [[256, "<64 hex>"], [256, "<64 hex>"], [32, "<64 hex>"]]
}
```

It is a **valid work** when:

* `p` is `"dogebar"` and `op` is `"work"`;
* `name` is a string of 1–200 characters and `type` a string of at most 100;
* `pieces` has 1–4,096 entries, each `[S, h]`, where `S` is a weight and `h` is 64 lowercase hex;
* `length` is an integer from 1 to the sum of the pieces' fill lengths (§4.2);
* `sha256` is 64 lowercase hex.

Unknown keys are ignored. A work is identified by its inscription id and never changes. Anyone may
publish any work; two works with the same content are two different works.

### 4.2 Pieces

Piece `k` of a work has weight `S_k` and a fill of exactly `S_k × 1000 − 172` bytes. The work's
bytes are split into fills in order and the last fill is padded with zero bytes. `h_k` is the
SHA-256 of piece `k`'s fill. The **whole work** is the fills joined in order and truncated to
`length`; its SHA-256 is `sha256`. Indexers SHOULD mark a work complete, with this hash checked,
once every piece is cast.

### 4.3 Work bars

An inscription is a **work bar** for piece `k` of work `W` when:

1. Rules 1–3 and 5 of §3 hold.
2. The hallmark names a valid work `W` completed before this inscription's genesis transaction.
3. `k` is less than the number of pieces, `S` equals `S_k`, and SHA-256 of the fill equals `h_k`.
4. It is the first inscription meeting 1–3 for that `(W, k)`, in completion order.

Work bars do not use a block's open-bar slots. Starting a chained Doginal reserves nothing:
whoever gets all the bytes on chain first holds the piece. Later correct copies are not bars;
indexers MAY label them "uncounted copy".

## 5. Mint marks

### 5.1 Refiners

A site, wallet or person that casts bars for others may register as a **refiner** with an
inscription of content type `application/json`, completed at height `A₀` or later:

```json
{ "p": "dogebar", "op": "refiner", "mark": "DLOL", "pay": "D…", "fee": "50000000" }
```

* `mark`: 4 characters `[A-Z0-9]`.
* `pay`: a Dogecoin mainnet address.
* `fee`: koinu, a decimal string from `0` to 18 digits.

The first valid registration of a mark, in completion order, owns it forever. Later registrations
of the same mark are ignored. A refiner who wants new terms registers a new mark.

### 5.2 Verified marks

A bar's mint mark is **verified** when the hallmark's `MMMM` names a refiner registered before the
bar's genesis transaction, and the outputs of the genesis transaction pay that refiner's `pay`
address at least `fee` koinu in total. Otherwise the bar is still a bar and its mark counts as
`----`.

The fee is the proof: a mark cannot be stamped without paying the refiner who owns it. Each site
earns its own fee for its own work. The protocol takes nothing, and a mark never affects whether a
bar is valid or which bar wins a slot.

## 6. What an indexer records

For each bar, from data it already has:

* kind (`open` or `work`), weight, casting coin, verified mint mark;
* open bars: the slot (the bar's name);
* work bars: the work id and piece number.

Bars add no transfer rules and can never change a balance. Two indexers can only disagree about
which inscriptions are bars, and §3–§5 decide that from chain data alone.

Reorganizations: bar status follows the inscription. A reorg that moves or removes a completion
re-runs the first-wins rules for the affected slots and pieces.

## 7. Recommendations (informative)

* **Rendering.** An open bar SHOULD carry an SVG or HTML fill that draws a bar with its weight,
  casting coin and mark, so any Doginals explorer shows it with no bar support. The slot is not
  known until the bar completes, so it is never in the art: marketplaces show it beside the bar. Pad with a comment of filler to the exact size; base64 noise is safe inside an XML
  comment because it contains no `--`. Marketplaces SHOULD draw work bars from the hallmark and the
  work's name, since a work's fill is raw data.
* **Contending for a slot.** Before broadcasting, a minting site SHOULD check the mempool and the
  current slot for another candidate of the same weight. A losing candidate is a plain inscription
  and its fees are spent. A 256 kB bar is about 175 chained transactions and nodes relay at most 25
  unconfirmed in a chain, so it completes over several blocks; its 256-block slot leaves room for
  that, but a caster should start early in the slot.
* **Markets.** Bars of one weight are interchangeable as blockspace. Marketplaces MAY take bids for
  "any 1 kB bar", show a floor per weight, and filter by slot and mark.
* **Works worth casting.** Only works the caster may legally publish: Dogecoin Core (MIT),
  public-domain texts, and the caster's own art and music.

## 8. Reference

`reference/dogebar.mjs` (no dependencies) makes and checks hallmarks, builds open bars of exact
size, splits a file into a work, parses refiner registrations, and classifies an inscription.
`reference/vectors.json` holds test vectors; `node reference/check.mjs` runs them.
