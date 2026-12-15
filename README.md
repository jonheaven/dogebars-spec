# Doge Bars

Bars of Dogecoin blockspace: Doginals of exact, standard weights (1 kB to 256 kB), minted at a
fixed rate per block, forever. An open protocol any indexer, marketplace or wallet can honor, with
no owner and no protocol fee. Rules: [spec.md](spec.md). Reference code and vectors:
[reference/](reference/).

Working name. Draft by the doginals.lol team, written to be co-authored with other Dogecoin
builders before launch: issues and pull requests welcome. License: CC0.

## Where it comes from

[Bitbars](https://bitbars.io) on Bitcoin: Ordinals inscriptions of exactly N kB, sold as bars of
blockspace. Three series: Classic, White Noise (random bytes), Engraved (a recording cut into
one-of-a-kind pieces). One operator runs the mint, marketplace, wallet and API. There is no spec,
and only bars minted on its site count.

Doge Bars keeps the idea and changes the shape: a rule anyone can check from the chain, many mint
sites, and a fixed issuance schedule instead of unlimited supply.

## The questions a buyer should ask

**What do I actually own?** A Doginal: bytes on Dogecoin, held by your address like any other
inscription. Its hallmark carries its weight, the coin it was cast from and the mint that made it.
Its slot comes from the block it lands in, which indexers read from the chain.

**Is the gold bar on chain, or drawn by the website?** For open bars, on chain. The inscription
itself is an SVG image (after the 172-byte hallmark, which is an invisible comment), padded to
the exact weight, so any explorer that shows Doginals draws the bar with no Doge Bars support. See
[examples/](examples/). For work bars the bytes are the work itself (say, a slice of Dogecoin Core
source), so marketplaces draw the bar from the hallmark and the work's name.

**How is supply controlled?** By the chain's clock. An open bar of weight S can be minted once
every S blocks: 1,440 one-kB bars a day at most, about 5.6 of the 256 kB. Nobody can pre-mint,
nobody can print more, and an empty slot is gone forever. Works are finite by definition: each
piece exists once.

**Who gets the money?** Miners get the network fees. The site you mint at gets its posted mint
fee, which is what makes its mint mark real. The protocol takes nothing, and there's no team
allocation or premine.

**Why would anyone buy one?**

* **A specific block.** "The 1 kB bar of block 6,969,420." Birthdays, launch blocks, meme numbers.
* **Early slots.** The first day of bars only happens once.
* **Mint marks.** Like D, P and S on coins: which mint stamped it. Rival mints, rival collectors.
* **Sets.** Own a piece of Dogecoin Core, inscribed on Dogecoin; complete a work.
* **Blockspace as a commodity.** Bars of one weight are interchangeable, so they can have a floor
  price, bids for "any 1 kB bar", and an index of total kB minted.

**What problem does it solve?** Mostly it's a collectible and a market primitive. It doesn't fix
payments. It does give Dogecoin miners steady fee demand, and gives every Doginals marketplace one
shared, open collectible standard. That keeps liquidity in one market instead of split by site.

**What are the risks?**

* **Demand is unproven.** The Bitbars marketplace had nothing listed when we checked.
* **The cost floor is low.** Dogecoin blockspace is cheap, so a bar's value is its slot and its
  story, not its production cost.
* **Losing a slot race wastes fees.** Mint sites should check the mempool first.
* **Chain growth.** That's why heavier bars are rarer: open bars add at most 9 kB per block on
  average.

## The four-founder lens

* **Satoshi:** no trusted mint. Validity comes from an inscription's bytes and its genesis
  transaction, which every Doginals indexer already has. Chain growth is bounded.
* **Casey Rodarmor:** bearer assets on L1, ordinary Doginals, a tiny rule set, fair issuance,
  no premine, no protocol fee.
* **CZ:** standard weights make bars a fungible commodity per weight, so there's one order book,
  floor prices and bids, and every marketplace shares the liquidity.
* **Elon:** fun and memeable. A bar for every block, special block numbers, mint rivalries, and
  share cards on X.

## Two mints, one market

Two sites (or ten), each with its own mint mark, for example `DLOL` for doginals.lol:

1. **Both index every bar** with the same rules and pass the same vectors.
2. **Both mint.** Each sets its own fee and earns it. Collectors pick a mark.
3. **Both trade every bar.** A bar minted on one site is listed, shown and bought on the other.
   Agree on one listing format (signed PSBT offers) so one listing works on both.
4. **Both launch together** at the same activation height, and announce together.
5. **First work, cast together:** the Dogecoin Core source tree (MIT), pieces split between the
   two mints.

## To agree before launch

* The name (and so the hallmark magic).
* The activation heights `A₀` (registrations) and `A` (bars).
* Mint marks and fees for each launch site.
* The shared listing format, and who builds what (mint pages, indexer support, explorer pages).
