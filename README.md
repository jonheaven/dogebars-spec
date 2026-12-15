# Doge Bars

> Ð is the dog. 子 is the puppy. Work turns puppies into metal.

Doge Bars turns Dogecoin's proof of work into precious metal. Gold, platinum and moon are
**struck by the chain itself**, on the luckiest blocks ever mined. Copper, bronze and silver are
**cast by anyone** who does the work with Dogecoin's own hash function. An open protocol with no
owner, no mint, no premine and no protocol fee. Rules: [spec.md](spec.md). Reference code and test
vectors: [reference/](reference/). Example bars: [examples/](examples/).

Working name. Drafted by the doginals.lol team to be co-authored with other Dogecoin builders
before launch: issues and pull requests welcome. License: CC0.

## The story

Every minute, miners around the world hash to find the next Dogecoin block. Each block has a
target, and any hash below it wins. Most winning hashes are just barely good enough. But once in a
while a miner finds a hash so far below the target that it is ten thousand, a hundred thousand, a
million times better than it needed to be.

Nobody can plan that. No pool, no bot, no whale. It is pure luck, spread fairly over all the
hashpower in the world, and it has been happening since December 2013.

**Those blocks strike bars.** One in 10,000 blocks strikes gold: about one a week. One in 100,000
strikes platinum: about one a season. One in a million strikes a moon bar: about one every two
years. Each bar lives on the block's first koinu and belongs to whoever holds it. Some sit in
mining pools. Some were spent long ago and travel through wallets that don't know they carry gold.
Some are in wallets nobody will ever open again.

Everyone else can **cast** bars by hand, the way Dogecoin itself was mined over the years:

* **Copper** takes a CPU, like the first shibes mining in 2013. A minute or two in a browser.
* **Bronze** takes a GPU, like the mining rigs of 2014.
* **Silver** takes an ASIC, the machines that mine Dogecoin today.
* **Gold and above** only the whole network can make.

Every cast bar is an inscription of an exact weight (1, 10 or 100 kB) whose art is on chain, and
its assay, the mining work it holds, is measured in koinu against Dogecoin's own difficulty.

## The questions a buyer should ask

**Who issues them?** Gold, platinum and moon: the chain, by luck, at rates set by probability. Copper,
bronze and silver: anyone, by work. Nobody can issue more gold than the chain strikes.

**How is supply controlled?** Struck bars: about 52 gold, 5 platinum and half a moon a year, plus the
ones struck since 2013 (about 660 gold, 66 platinum and 6 moon by probability; the exact list comes
from scanning the chain). Cast bars: unlimited, but every one costs real work, and the work for
each metal rises with Dogecoin's difficulty.

**How do you stop bots?** With work, the only fair gatekeeper that needs no gatekeeper. Struck bars
can't be botted at all: they come from block luck, so the only way to find more is to mine Dogecoin.
Cast bars cost proof of work per bar, so a bot pays the same price per bar as a person. Contested
work pieces require at least the work's metal, so sniping a piece costs real hardware time.

**Is it fair?** Struck bars go to whoever found the block, in exact proportion to hashpower, then
reach everyone else through open markets: miners turning luck into something people can own.
Anyone with a laptop can cast copper today.

**What do I own?** A struck bar is a koinu: the first koinu of its block, held in your wallet like
rare sats on Bitcoin. Its holder can inscribe art onto that koinu (a **struck cast**) so every
Doginals explorer shows it. A cast bar is a Doginal: an exact weight of bytes, its art on chain, its
work checkable by anyone.

**Why would anyone want one?**

* **Gold that can't be faked or printed.** Its proof is the block itself.
* **History.** "The gold bar of block 1,234,567", struck on a date, by a pool, with an exact luck number.
  The luckiest block in Dogecoin history is a number someone holds.
* **Treasure hunting.** Old struck koinu are out there in ordinary wallets. Check yours.
* **The mining eras.** Copper, bronze and silver mirror CPU, GPU and ASIC. Number nerds get assays in
  koinu, luck factors and hashes. Normies get actual Dogecoin gold bars.
* **Mint marks and works.** Rival mints stamp their own bars; works like the Dogecoin Core source can be
  cast piece by piece and completed as a set.

**What does it solve?** It gives Dogecoin's proof of work, the thing that secures the chain, a form
people can own, see and trade. It gives miners a new way to earn from luck. It gives every Doginals
marketplace one shared, open collectible with a real supply schedule.

**What are the risks?** Demand is unproven (the Bitbars marketplace had nothing listed when we
checked). Struck-bar owners need koinu-aware wallets or a struck cast to show them off. Cast bars
are unlimited in count, so their value is in metal, weight and story, not scarcity. Prices are
markets, not promises.

## Doge Bars and Bitbars

[Bitbars](https://bitbars.io) on Bitcoin inspired this: Ordinals inscriptions of exactly N kB, sold
as bars of blockspace, in three series (Classic, White Noise, and Engraved, a recording cut into
one-of-a-kind pieces), from one operator's mint and marketplace.

| | Bitbars (Bitcoin) | Doge Bars (Dogecoin) | Why |
| --- | --- | --- | --- |
| What it is | A product: one site's mint, marketplace, wallet and API | An open protocol any indexer or site can honor | Two sites (or ten) can mint and trade the same bars; no one can switch it off |
| Validity | Whatever bitbars.io's server recognizes | Rules anyone checks from chain data, with test vectors | Indexers agree by construction |
| Source of value | Blockspace: Bitcoin fees are expensive, so bytes are costly | Proof of work and block luck | Dogecoin blockspace is cheap (Ð 0.01 per kB). Copying Bitbars directly would make cheap, endless bars with no market. Dogecoin's scarce thing is work |
| Who issues the rare ones | The mint, on demand | The chain, by block luck | Can't be botted, premined or printed |
| Supply | Unlimited Classic and White Noise; finite Engraved | Struck: fixed by probability. Cast: unlimited but each costs work. Works: finite | Scarcity comes from the chain, not from a team |
| Size unit | 1 kB = 1,000 bytes (early bars 1,024) | 1 kB = 1,000 bytes | Same. Dogecoin fees are priced per kB, so it is the chain's own unit |
| Sizes | 1–256 kB, powers of two (9 sizes) | 1, 10, 100 kB | Decimal like the koinu and metric bullion. 100 kB is Dogecoin's largest standard transaction. Fewer sizes, deeper markets |
| Self-reference | Each bar names its sat | Each bar names its casting coin, and its work is bound to it | Same anti-copy idea, without needing a koinu index for cast bars |
| Grades | None | Copper, bronze, silver (work); gold, platinum, moon (luck) | Gives number nerds something real to measure, and normies "gold" |
| Engraved series | A recording cut into one-of-a-kind bars | Works: any publishable file cut into pieces, first to complete each piece | Same idea, open to anyone, with a minimum metal against sniping |
| White Noise | Random bytes, hidden until clicked | Any cast bar may pad with random noise | Kept as an art option, not a series |
| Art | On chain, draws its sat number | On chain SVG in the metal's finish, weight and mark | Same: the art is the inscription |
| Fees | No mint fee; network fees and 330-sat postage | No protocol fee; each mint sets its own fee through its mint mark; dust-limit postage | Sites earn for their service; the protocol stays neutral |
| Trading | Their marketplace, signed sale offers, no fee | Any marketplace, the same kind of signed offers | Same mechanism, shared liquidity |
| Mining | None | Cast bars use an 80-byte header like a Dogecoin block, so Dogecoin mining software and hardware can mine them | Turns Dogecoin's miners into bar makers |

Where it doesn't need to differ, it doesn't: exact-size inscriptions, on-chain art, one-of-a-kind
work pieces, no protocol fee, signed-offer trading.

## The four-founder lens

* **Satoshi:** proof of work as the source of value, no trusted party. Struck bars are a pure function
  of block headers; cast bars are hashcash on Dogecoin's own hash.
* **Casey Rodarmor:** bearer assets on L1. Struck bars are ordinal theory for luck: the first koinu of
  a lucky block, like rare sats. Cast bars are plain Doginals. A small rule set, fair issuance.
* **CZ:** liquidity and standards. Fixed weights and metals make cast bars a commodity with floors and
  bids; struck bars are unique trophies; one open standard means one market.
* **Elon:** fun and Doge-native. Actual Dogecoin gold, a moon metal, miners striking gold, and a
  story anyone gets in one sentence.

## Two mints, one market

Each mint registers a mark (example: `DLOL` for doginals.lol) and sets its own fee. Both index every
bar with the same rules and pass the same vectors. A bar minted on one site lists, shows and sells
on the other through one shared signed-offer format. They launch together at the same activation
height. A first joint work: the Dogecoin Core source tree (MIT), cast piece by piece.

## To agree before launch

* The name (and so the hallmark magic).
* Activation heights `A₀` and `A`.
* Mint marks and fees.
* The shared listing format, and who builds what.
* The struck-bar list from a full chain scan, published alongside the spec.
