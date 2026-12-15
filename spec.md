# Doge Bars — Protocol Specification v0.1

**Status:** Launch Draft
**Chain:** Dogecoin mainnet
**Built on:** Dogecoin block headers and Doginals inscriptions (no new transaction format)
**Protocol fee:** none
**License:** CC0
**Name:** working name; the hallmark magic changes with it before launch
**Why and lore:** [README.md](README.md)

Doge Bars turns Dogecoin's proof of work into precious metal.

* **Struck bars** are issued by the chain. When a block's proof of work beats its own target by
  10,000 times or more, that block strikes a bar of gold, platinum or moon onto its first koinu.
  No one can mint, claim or bot one. They exist all the way back to 2013 and arrive at a rate set
  by probability alone.
* **Cast bars** are made by people. They are inscriptions of an exact weight (1, 10 or 100 kB)
  carrying proof of work done with Dogecoin's own hash function. Copper takes a CPU, bronze a
  GPU, silver an ASIC, graded against the network's difficulty. Only the chain strikes gold.

Any indexer, marketplace or wallet may honor bars. Nobody runs a mint, owns a registry or
collects a fee.

## 1. Terms

* **Koinu (子):** 10⁻⁸ DOGE. Amounts of work are written in koinu: `子 100,000`.
* **Target:** a block's target, from the compact `bits` in its header.
* **PoW hash:** `scrypt(header, header, N=1024, r=1, p=1, 32 bytes)` of a block's proof-of-work
  header, read as a little-endian 256-bit number. The proof-of-work header is the block's own
  header, or for merge-mined (AuxPoW) blocks, from block 371,337, the parent block's header.
* **Body**, **genesis transaction**: an inscription's content bytes, and the transaction its id
  `<txid>i<n>` names.
* **Casting coin:** the outpoint spent by the genesis-transaction input whose scriptSig carries the
  inscription's envelope.
* **Completion:** the transaction carrying the body's last chunk. **Completion order:** block
  height, then position in the block, then envelope index.
* **Weights:** `W ∈ {1, 10, 100}` kB, 1 kB = 1,000 bytes. 1 kB is Dogecoin's fee unit; 100 kB is
  its largest standard transaction.
* **Heights:** `A₀`, from which work and refiner registrations count, and `A`, from which cast bars,
  work pieces and struck casts count. `A₀ ≤ A`, both TBD. Struck bars have no activation height.

## 2. The metals

| Metal | Kind | Requirement | How often |
| --- | --- | --- | --- |
| Moon | struck | block luck ≥ 1,000,000 | 1 in 1,000,000 blocks (≈ 1.9 years) |
| Platinum | struck | block luck ≥ 100,000 | 1 in 100,000 blocks (≈ 69 days) |
| Gold | struck | block luck ≥ 10,000 | 1 in 10,000 blocks (≈ 7 days) |
| Silver | cast | assay ≥ Ð 1 (子 100,000,000) | ASIC work |
| Bronze | cast | assay ≥ 子 100,000 (the dust limit) | GPU work |
| Copper | cast | assay ≥ 子 1 | CPU work |

Luck and assay are defined in §3 and §5. The frequencies of struck metals follow from the hash
being uniform below the target: the chance that it is at least `k` times below is exactly `1/k`.

## 3. Struck bars

For every block `h ≥ 1`, let `T` be its target and `P` its PoW hash. Its **luck** is
`floor(T / max(P, 1))`. A block whose luck is at least 10,000 **struck** a bar:

* **moon** if luck ≥ 1,000,000; else **platinum** if luck ≥ 100,000; else **gold**.

The bar lives on the block's **first koinu**: the first koinu of the block's subsidy, numbered
`starting_koinu[h]` on the Rare Koinu number line. It belongs to whoever holds that koinu and moves
with it under ordinal theory (first in, first out). Its name is its metal and block: "the gold bar
of block 1,234,567".

Struck bars are a pure function of block headers: anyone with a Dogecoin node can list every one
ever struck. Tracking their owners needs a koinu index. An indexer without one MAY list struck
bars without owners.

## 4. The hallmark

Every cast bar, work piece and struck cast (§5–§7) is an inscription whose body is exactly
`W × 1000` bytes and begins with a hallmark of exactly **238 ASCII bytes**:

```
<!--DOGEBAR 1 K WWW M MMMM C…64 VVVV RRRRRRRR X…64 IIII PPPPPP vvvvvvvv tttttttt bbbbbbbb nnnnnnnn eeeeeeeeeeeeeeee-->
```

One space between fields, lowercase hex, nothing else.

| Field | Width | Meaning |
| --- | --- | --- |
| `K` | 1 | kind: `C` cast bar, `W` work piece, `S` struck cast |
| `WWW` | 3 | weight in kB: `001`, `010` or `100` |
| `M` | 1 | metal: `C` copper, `B` bronze, `S` silver; `-` for a struck cast |
| `MMMM` | 4 | mint mark `[A-Z0-9]{4}`, or `----` (§8) |
| `C…`, `VVVV` | 64, 4 | casting coin: txid (display order), vout (hex) |
| `RRRRRRRR` | 8 | hex height: the reference block for `C` and `W`; the struck block for `S` |
| `X…`, `IIII` | 64, 4 | work inscription id: txid and index `n`; zeros unless `K` is `W` |
| `PPPPPP` | 6 | piece number in the work; zeros unless `K` is `W` |
| `vvvvvvvv tttttttt bbbbbbbb nnnnnnnn` | 8 each | proof of work: version, time, bits, nonce (hex, big-endian) |
| `eeee…` | 16 | proof of work: extranonce, 8 bytes |

The proof-of-work fields are bytes 183–234 of the body. For `S` they are all zeros. The hallmark is
an HTML/XML comment, so an SVG or HTML body still renders. The bytes after it are the **fill**.

## 5. Cast bars

### 5.1 The work

A cast bar carries proof of work in an 80-byte header laid out exactly like a Dogecoin block
header, so the same software and machines that mine Dogecoin can mine bars:

```
K      = sha256d(body without bytes 183–234)          every byte but the proof-of-work fields
prev   = sha256d(casting txid, 32 bytes internal order ‖ vout, 4 bytes LE)
root   = sha256d(K ‖ extranonce)
header = version LE32 ‖ prev ‖ root ‖ time LE32 ‖ bits LE32 ‖ nonce LE32
P      = PoW hash of header (§1)
```

`version`, `time` and `bits` are free; miners SHOULD put the reference block's bits in `bits`.

The **assay** is the work's share of a block's work at the reference height, priced at the
Ð 10,000 block reward:

```
assay = floor(T_ref × 1,000,000,000,000 / max(P, 1))   koinu
```

where `T_ref` is the target of the reference block `R`.

### 5.2 Validity

An inscription is a **cast bar** when:

1. Its body is exactly `W × 1000` bytes and begins with a well-formed hallmark with kind `C`,
   weight `W` and zero work fields.
2. The hallmark's casting coin is the inscription's casting coin.
3. Its completion is at height `A` or later, and `R` is below the completion height by at most
   1,440 blocks (one day).
4. Its assay reaches its metal: 子 1 for copper, 子 100,000 for bronze, 子 100,000,000 for silver.

There is no limit on how many cast bars exist: each costs its work and its fees. A bar that fails
any rule is a plain inscription. Rule 2 and `prev` make the work specific to one coin, so copies
are not bars; rule 3 stops work done against an old, easier target.

## 6. Works

### 6.1 Publishing a work

A work is an inscription of content type `application/json`, completed at `A₀` or later:

```json
{
  "p": "dogebar",
  "op": "work",
  "name": "Dogecoin Core 1.14.9 source",
  "type": "application/gzip",
  "metal": "B",
  "length": 4718230,
  "sha256": "<64 hex: SHA-256 of the whole work>",
  "pieces": [[100, "<64 hex>"], [100, "<64 hex>"], [10, "<64 hex>"]]
}
```

It is valid when `p`/`op` match; `name` has 1–200 characters and `type` at most 100; `metal`, if
present, is `C`, `B` or `S` (default `C`); `pieces` has 1–4,096 entries `[W, h]` with `W` a weight
and `h` 64 lowercase hex; `length` is from 1 to the total fill capacity; `sha256` is 64 lowercase
hex. Unknown keys are ignored. A work never changes.

Piece `k` has a fill of exactly `W_k × 1000 − 238` bytes. The work's bytes are split into fills in
order, the last padded with zero bytes; `h_k` is the SHA-256 of fill `k`. The whole work is the
fills joined in order, truncated to `length`, with SHA-256 `sha256`.

### 6.2 Work pieces

An inscription is **piece `k` of work `X`** when:

1. Rules 1–4 of §5.2 hold, with kind `W` instead of `C` and the work fields naming `X` and `k`.
2. `X` is a valid work completed before this inscription's genesis transaction.
3. `k` is below the number of pieces, `W` equals `W_k`, the metal is at least the work's metal, and
   SHA-256 of the fill equals `h_k`.
4. It is the first inscription meeting 1–3 for `(X, k)`, in completion order.

The work's metal makes a contested piece cost real work to take.

## 7. Struck casts

The holder of a struck bar may give it art that any Doginals explorer shows. An inscription is the
**struck cast** of block `B` when:

1. Its body is exactly `W × 1000` bytes and begins with a well-formed hallmark with kind `S`, metal
   `-`, `R = B`, and zero work and proof-of-work fields.
2. The hallmark's casting coin is the inscription's casting coin, and its completion is at `A` or later.
3. Block `B` struck a bar (§3).
4. The inscription was made on block `B`'s first koinu.
5. It is the first inscription meeting 1–4 for `B`, in completion order.

Rule 4 needs a koinu index. The struck cast travels with the koinu, so it never separates from the bar.

## 8. Mint marks

A site or person that casts bars for others may register as a **refiner** with an inscription of
content type `application/json`, completed at `A₀` or later:

```json
{ "p": "dogebar", "op": "refiner", "mark": "DLOL", "pay": "D…", "fee": "50000000" }
```

`mark` is 4 characters `[A-Z0-9]`, `pay` a Dogecoin mainnet address, `fee` a decimal string of
koinu (0 to 18 digits). The first valid registration of a mark, in completion order, owns it
forever.

A bar's mark is **verified** when the hallmark names a refiner registered before the bar's genesis
transaction and the genesis transaction's outputs pay that refiner's `pay` address at least `fee`
koinu in total. Otherwise the mark counts as `----`. A mark never affects whether a bar is valid.

## 9. What an indexer records

* **Struck bars:** block, metal, luck, first koinu; with a koinu index, its location and owner.
* **Cast bars:** weight, metal, assay, verified mark, reference height, completion height.
* **Work pieces:** as cast bars, plus work and piece. A work is complete once every piece exists.
* **Struck casts:** block and inscription.

Owners, transfers, listings and sales are ordinary Doginals (and, for struck bars, ordinary koinu
tracking). Bars never change a balance. Two indexers can only disagree about which inscriptions are
bars, and §3–§8 decide that from chain data. After a reorganization, re-run the first-wins rules
for the affected works and struck blocks.

## 10. Recommendations (informative)

* **Art.** A cast bar's metal is chosen before mining, so its art SHOULD show the finish: copper,
  bronze or silver, with its weight and mark. The block and assay are only known later:
  marketplaces show them beside the art. Pad to the exact weight with a comment; base64 noise is
  safe inside an XML comment because it contains no `--`.
* **Mining.** Copper is a minute or two of browser work at today's difficulty. GPU and ASIC miners
  can mine bars through a stratum bridge: `coinb1 = K`, `coinb2` empty, `extranonce1 ‖ extranonce2`
  = the 8-byte extranonce, no merkle branch, `prevhash = prev`. Every metal's work scales with
  Dogecoin's difficulty, the way mining itself does.
* **Mempool.** Doginals data sits in scriptSigs that signatures don't cover. A node that altered a
  bar's bytes in flight would break its proof of work, so mint sites SHOULD broadcast through
  several nodes.
* **Markets.** Struck bars are unique (one per block). Cast bars of one weight and metal are
  interchangeable: marketplaces MAY show floors and take bids per weight and metal.
* **Works worth casting.** Only works the caster may publish: Dogecoin Core (MIT), public-domain
  texts, the caster's own art and music.

## 11. Reference

`reference/dogebar.mjs` (no dependencies; Node's built-in scrypt) computes struck bars, builds
and mines cast bars and work pieces, makes struck casts, parses works and refiners, and classifies
inscriptions. `node reference/check.mjs` runs `reference/vectors.json`. Example bars:
[examples/](examples/).
