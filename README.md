# Doge Bars

> Ð is the dog. 子 is the puppy. Melt the puppies, and the chain strikes the metal.

<p align="center">
  <img src="examples/gold-block-6543210.svg" width="49%" alt="A gold bar engraved with a New Year note, Ð 1,240 melted">
  <img src="examples/mars-block-6543210.svg" width="49%" alt="A Mars bar under the red planet, Ð 6.9M melted">
  <img src="examples/platinum-block-6543210.svg" width="49%" alt="A platinum bar struck through the DLOL mint mark">
  <img src="examples/silver-block-6543210.svg" width="49%" alt="A silver bar, Ð 42 melted">
</p>

Doge Bars turns Dogecoin's proof of work into precious metal. **The chain strikes the bars**: every
lucky block makes one, about 22 silver a day, 6 gold a week, 1 platinum a week, a moon every two
years and a Mars bar once per Mars launch window.
**People prospect for them** by melting DOGE, and each strike draws its winner from everyone who
melted since the last one. The bar lands in the winner's wallet. An open protocol with no owner, no
mint, no premine and no protocol fee. Rules: [spec.md](spec.md). Why every rule is the way it is,
and what we rejected: [DESIGN.md](DESIGN.md). Reference code and test vectors:
[reference/](reference/). Example bars: [examples/](examples/). Questions from skeptics and
builders: [FAQ.md](FAQ.md).

Working name. Drafted by the doginals.lol team to be co-authored with other Dogecoin builders
before launch: issues and pull requests welcome. License: CC0.

## The story

Every minute, miners around the world race to find the next Dogecoin block. Each block has a
target, and any hash below it wins. Most winning hashes are only just good enough. But now and then
a miner finds a hash far below the target: 60 times better than it needed to be, or 1,440, or
10,080, or 525,600. Those are Dogecoin's hour, day, week and year, counted in blocks.

Nobody can plan that. No pool, no bot, no whale. It is pure luck, spread fairly over all the
hashpower in the world, and it has been happening since December 2013.

**Those blocks strike bars**: silver for an hour's luck, gold for a day's, platinum for a week's,
moon for a year's, and **Mars** for the luck of a whole Mars window, the 780 days between launches
from Earth to Mars. Doge went to the moon. The Mars bar is where it goes next.

**Prospectors melt DOGE to win them.** A claim is one small transaction that destroys at least Ð 1
(it sends it to an `OP_RETURN`, which nobody can ever spend). When the next lucky block arrives, its
own hash picks one claim from everyone who melted since the last strike, with chances in proportion
to the DOGE melted. The bar appears in the winner's wallet. The bar's **weight** is all the DOGE
melted in its round: the losers' DOGE melts into the winner's bar.

**A claim can say something.** The same burn carries a short message, so "Ð 500 for the new year" is
a burn anyone can read and a ticket in the draw. If it wins, the words are engraved on the bar.

**Losing still counts.** A melt that doesn't win becomes **copper ore** on your address: Ð 1 melted,
1 ore. Ore piles up round after round, and once you have Ð 100 of it, one small transaction
**forges** it into a copper bar, engraved with whatever you write, in your wallet to keep or sell.
Every claim ends in a bar or in ore toward one.

Before launch, and whenever nobody claims, bars stay with the miner who struck them: the **wild
bars**. About 100,000 silver, 3,900 gold, 630 platinum, 7 moon and 6 Mars bars were struck between 2013
and today. Some sit with mining pools. Some were spent long ago and travel through wallets that
don't know they carry gold. Some are in wallets nobody will ever open again.

## Why write a note

Every claim can carry up to 78 bytes of your own words, and the bar that wins is engraved with them
for good. That turns each round into a small custom mint of your own:

* **You write the inscription before the metal exists.** Nobody knows whether the next strike is a
  silver bar or a Mars bar. Write something worth keeping, and if luck lands Mars on it,
  your words are on one of the rarest objects on Dogecoin.
* **Grails get made, not bought.** A gold bar engraved "much wow 2027" from the first block of the
  year, a moon bar that says "i told you so" at the top of a cycle: the words and the moment make the
  grail. Collectors bid on what a bar says as much as on its metal.
* **It's a burn with a message, the oldest Dogecoin custom.** "Ð 500 for the new year" is a post
  anyone can read, a place on the burn boards, and a ticket in the draw, all in one transaction.
* **Nobody's permission.** The engraving is chain data. Every explorer, wallet and marketplace that
  reads Doge Bars shows the same words on the same bar.

## Why it lasts

A Doge Bar is not a promise from a company. Everything that makes it valuable is a property of
Dogecoin itself:

* **Nobody can print one.** Only proof of work strikes bars, the same hashpower that secures every
  DOGE. No team, site or indexer decides when a bar exists, what metal it is, or how many there are.
* **Nobody can take one.** A bar is one koinu in your own wallet. No site can freeze it and no indexer
  can move it: any indexer rebuilds every bar from the chain alone and gets the same answer.
* **Nobody can erase it.** The strike, the burn, the note and every hand the bar passes through are in
  Dogecoin's chain, copied on thousands of nodes and running since 2013. They outlast any website.
* **Nobody can stop you.** A claim is one ordinary transaction any wallet can build. Sites may add a
  mint mark; none can refuse your claim, and one that hides an engraving cannot remove it from the
  chain.
* **The price is proof.** Every won bar carries the DOGE melted for it, provably destroyed and paid to
  nobody. What the crowd burned is what the bar weighs.
* **The odds are public.** Each metal's chance is fixed by math (a block reaches luck `k` with chance
  exactly `1/k`), and your share of a round's melt is your chance to win it. Sites SHOULD show both
  before anyone melts.
* **It's Doge's own story.** Struck by Dogecoin since 2013, stamped with Kabosu, engraved by the
  people who won them. To the moon, then to Mars.

## What you see, step by step

1. On a Doge Bars site you press **Prospect**, choose how much to melt, say Ð 10, and write a note
   if you like. Your wallet signs one transaction.
2. Within the hour the next lucky block lands. The site shows the round: who melted, how much, and
   the draw.
3. If you win, the bar is already in your wallet. Any Doge Bars-aware wallet or explorer shows it as
   "Gold bar · block 6,543,210 · Ð 1,240 melted".
4. Optionally, you **cast** it: inscribe the bar's art onto it so every Doginals explorer shows it,
   even ones that don't know Doge Bars. One small inscription, only for bars someone cares about.
5. You sell it on any marketplace that honors Doge Bars, or keep it.

## The numbers

A valid block's hash is spread evenly below its target, so a block reaches luck `k` with chance
exactly `1/k`. With 1,372 blocks a day (Dogecoin's rate in December 2026):

| Metal | Block luck | How often | Per year | Already struck since 2013 |
| --- | --- | --- | --- | --- |
| Silver | 60 or more | 22 a day | ~8,000 | ~103,800 |
| Gold | 1,440 or more | 6 a week | ~300 | ~3,870 |
| Platinum | 10,080 or more | 1 a week | ~49 | ~632 |
| Moon | 525,600 or more | 1 every 2 years | ~0.5 | ~7 |
| Mars | 1,123,200 or more | 1 per Mars window | ~0.45 | ~6 |

(Each metal counts only the blocks that miss the next metal up.) The "already struck" column is the
expectation over 6.5 million blocks; the exact list comes from scanning the chain.

A round lasts about an hour, so there is always one open. Dogecoin carries about 26,000 transactions
a day, so even a few hundred claims a day is a lot of new activity without filling blocks.

## The questions a buyer should ask

**Who issues them?** Dogecoin's proof of work. No team decides when a bar exists, what metal it is,
or how many there are.

**How is supply controlled?** By probability, forever. About 8,000 silver, 300 gold and 49 platinum a
year, a moon every two years and a Mars bar every Mars window, whatever anyone does. Melting more DOGE doesn't make more bars; it makes the same
bars heavier.

**How do you stop bots?** You can't bot luck. The only way to strike more bars is to mine Dogecoin.
Claims cost real DOGE, and a bot's Ð 100 has exactly the same chance as a person's Ð 100. No
allowlists, captchas or servers to game.

**Is it fair?** Strikes: in exact proportion to hashpower. Draws: in exact proportion to DOGE melted,
decided by a hash nobody knew until the block was found. Rules anyone can check, from the chain
alone.

**What do I own?** One koinu. Your wallet holds it, it moves like an inscription, and you can sell it
with the same kind of signed offer Doginals use.

**Can I sell it back instantly?** Not to the protocol: it holds no money, so there is nothing to
steal or rug. Any site or trader can run a standing bid ("I buy any gold bar for Ð X") from their own
DOGE, and competition sets the floor.

**What is it worth?** At least the story, and provably the burn: every bar shows the DOGE destroyed
to win it, its block, its luck and its hash. On Bitcoin, Bitbars' worth comes from expensive
blockspace. On Dogecoin, blockspace is cheap (Ð 0.01 per kB), so a Doge bar's worth comes from
things that can't be cheap: luck in Dogecoin's proof of work, and DOGE melted forever.

**Why would anyone want one?**

* **Gold that can't be printed.** Its proof is the block itself.
* **History.** "The moon bar of block 1,234,567", struck on a date, by a pool, with an exact luck
  number. The luckiest block in Dogecoin history is a number someone holds.
* **A burn with a prize.** DOGE is inflationary; prospecting melts it, and every bar records how much.
* **Treasure hunting.** Wild bars from 2013 on are out there in ordinary wallets. Check yours.
* **Something for everyone.** Number nerds get luck factors, hashes and weights. Normies get actual
  Dogecoin gold bars.

**Doesn't this fill the chain with junk?** No. A claim is a normal transaction with one small
`OP_RETURN` (80 bytes at most), not an inscription. Nothing is inscribed until a bar exists and its owner wants art.

**What are the risks?** Demand is unproven. Wallets need Doge Bars support to show bars before they
are cast. Melted DOGE is gone, win or lose.

## Doge Bars and Bitbars

[Bitbars](https://bitbars.io) on Bitcoin inspired this: Ordinals inscriptions of exactly N kB, sold
as bars of blockspace, in three series (Classic, White Noise, and Engraved, a recording cut into
one-of-a-kind pieces), from one operator's mint and marketplace.

| | Bitbars (Bitcoin) | Doge Bars (Dogecoin) | Why |
| --- | --- | --- | --- |
| What it is | A product: one site's mint, marketplace, wallet and API | An open protocol any indexer, wallet or site can honor | Two sites (or ten) can run it; no one can switch it off |
| Validity | Whatever bitbars.io's server recognizes | Rules anyone checks from chain data, with test vectors | Indexers agree by construction |
| Source of value | Blockspace: Bitcoin fees are expensive, so bytes cost real money | Proof-of-work luck, plus DOGE melted | Dogecoin blockspace is cheap. Copying Bitbars directly would make cheap, endless bars with no market |
| Who issues them | The mint, on demand | The chain, by block luck | Can't be botted, premined or printed |
| Supply | Unlimited Classic and White Noise; finite Engraved | ~8,000 a year, fixed by probability | Scarcity comes from the chain, not from a team |
| How you get one | Pay the mint, get a bar | Melt DOGE, win the next strike; or buy one | Turns issuance into an event every hour |
| Grades | Size (1–256 kB) | Metal by luck: silver, gold, platinum, moon, Mars | Rarity people grasp at a glance, on Dogecoin's own clock |
| What it is on chain | An inscription of exact size | A koinu, plus an optional cast inscription | Only bars someone cares about get inscribed |
| Self-reference | Each bar names its sat | Each bar is its koinu; a cast names its block and sits on the bar | Same anti-copy idea |
| Art | On chain, draws its sat number | On chain SVG: metal, block, weight in Ð and 子, mark, the winner's engraving, and the Kabosu face struck in by recursion to its existing inscription | Same: the art is the inscription |
| Fees | No mint fee; network fees and 330-sat postage | No protocol fee; each site sets its own through its mint mark; the melt is burned, not paid to anyone | Sites earn for their service; the protocol stays neutral |
| Trading | Their marketplace, signed sale offers, no fee | Any marketplace, the same kind of signed offers | Same mechanism, shared liquidity |
| Mining | None | Every block is a chance to strike | Dogecoin's miners are the mint |

Where it doesn't need to differ, it doesn't: on-chain art, no protocol fee, signed-offer trading.

## The four-founder lens

* **Satoshi:** proof of work as the source of value, no trusted party. Strikes and draws are pure
  functions of the chain.
* **Casey Rodarmor:** bearer assets on L1, ordinal theory for luck. A bar is a koinu, like a rare sat;
  casting is a plain Doginal.
* **CZ:** liquidity and standards. Five metals, deep markets, one open standard means one market.
* **Elon:** fun and Doge-native. Actual Dogecoin gold, meteorite moon bars, and a Mars bar struck only
  once per Mars launch window: Doge to the moon, then to Mars. A draw every hour, and a story anyone
  gets in one sentence.

## Two mints, one market

Each site registers a mark (example: `DLOL` for doginals.lol) and sets its own fee for sending claims.
Every site indexes every round with the same rules, so a claim sent from one site can win a bar that
shows and sells on all of them. They launch together at the same activation height.

## To agree before launch

* The name.
* The activation height `A`.
* The copper height `C` (it may equal `A`), and the Ð 100 forge minimum.
* Mint marks and fees. Register each site's mark in block `A` itself, so nobody squats it, with a
  fee floor above 0 so other sites cannot stamp it for free.
* The shared listing format, and who builds what.
* The wild-bar list from a full chain scan, published alongside the spec.
