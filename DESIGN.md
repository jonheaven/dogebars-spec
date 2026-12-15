# Why Doge Bars works this way

Every rule in [spec.md](spec.md) is a choice. This document says what each choice is for, what else
we considered, and why we didn't go with it. If you want to change a rule, start here: the reason it
exists may still apply.

## 1. What it has to do

| # | Goal | Why it matters |
| --- | --- | --- |
| G1 | **Issued by the chain**, not by a team or a site | Nobody can print more, favor friends or switch it off |
| G2 | **Scarce enough for a secondary market** | Endless, per-block supply (like many Dogecoin indexes) never builds one |
| G3 | **Frequent enough to stay alive** | Something to win every hour, not a bar once a year |
| G4 | **Fair, and no bots** | Every unit of effort gets the same chance, person or script |
| G5 | **No junk inscriptions** | Nobody should inscribe things nobody will ever trade |
| G6 | **Worth tied in** | The bar itself should prove something was paid for it |
| G7 | **Open** | Any indexer, wallet or marketplace can honor it, and sites benefit together |
| G8 | **Dogecoin-native** | Use Dogecoin's own parameters, not Bitcoin's |
| G9 | **A story and beautiful art** | People buy story; collectors buy beauty and provenance |
| G10 | **Works with today's wallets** | Claims are ordinary transactions; UTXO APIs (like MyDoge's) are enough to find your coins |
| G11 | **Nobody holds the money** | Permissionless means nothing to trust: no pot, no custodian, no owner to rug, seize or switch off |

## 2. The four designs we tried

| | A. Copy Bitbars | B. A bar per block | C. Struck + cast | **D. Strikes + melt (this spec)** |
| --- | --- | --- | --- | --- |
| How it works | Exact-size inscriptions; value is blockspace | Each slot of blocks opens one bar per weight; first to mint takes it | Rare bars struck by block luck go to miners; anyone hand-mines common bars with scrypt | Block luck strikes every bar; people melt DOGE for a weighted draw at each strike |
| G1 chain-issued | ✗ the mint issues | ~ the clock opens slots, people fill them | ~ rare ones yes, common ones by anyone | ✓ every bar |
| G2 scarce | ✗ unlimited | ✗ grows with every block forever | ✗ common bars unlimited | ✓ ~8,000 a year, fixed by probability |
| G3 frequent | ✓ | ✓ | ✗ gold weekly, moon every 2 years, and only miners got them | ✓ a draw about every hour, gold about daily |
| G4 fair, unbottable | ✗ whoever pays | ✗ mempool race, bots win | ~ rare: yes; common: ASICs beat people | ✓ luck can't be botted; Ð 1 from a bot = Ð 1 from a person |
| G5 no junk | ✗ | ✗ | ✗ every cast bar is an inscription | ✓ claims are one `OP_RETURN` of at most 80 bytes; art only on bars that exist |
| G6 worth tied in | ✗ on Dogecoin | ✗ | ~ work, but cheap for ASIC owners | ✓ the DOGE burned in its round, plus the luck |
| G7 open | ✗ one operator | ✓ | ✓ | ✓ |
| G8 Dogecoin-native | ✗ Bitcoin's scarce blockspace | ~ | ✓ scrypt, 子 assay | ✓ scrypt luck on Dogecoin's minute clock, 子, OP_RETURN burns |
| G9 story | ~ | ✗ | ✓ | ✓ the chain strikes, prospectors melt, wild bars since 2013 |
| G10 today's wallets | ✓ | ✓ | ~ hand-mining in a browser | ✓ claims are one ordinary transaction |
| G11 no custody | ✗ the mint takes the money | ✓ | ✓ | ✓ the melt is burned |

**Why A fails on Dogecoin.** Bitbars works on Bitcoin because blockspace there is expensive, so a
bar of bytes costs real money. Dogecoin fees are about Ð 0.01 per kB: a 100 kB "bar" costs about Ð 1.
Anyone could mint millions, so there is nothing scarce to trade.

**Why B fails.** Supply grows with the chain forever, and each slot goes to whoever reaches the
mempool first, which is a contest bots win.

**Why C fails.** Its rare bars were right (chain-issued, unbottable) but too rare to sustain a market,
and only miners received them. Its common bars were unlimited inscriptions, cheap for anyone with
an ASIC: exactly the junk G5 rules out.

**Why D.** It keeps C's best idea (the chain issues bars by luck), retunes the rarity to Dogecoin's
own clock so there is always a bar coming, and gives everyone a fair way to win them without making
any inscriptions.

**Copper, added to D.** Most prospectors lose most rounds. Copper gives every melt an outcome without
touching the draw: losing claims become ore, one ore per koinu melted, kept by the indexer on the
claim's address. Ore can't be sent, so there is no token to farm or trade, and forging lots of small
melts into one copper bar is a single small transaction, so the chain carries only the bars people
choose to make (G5). We rejected striking copper on every block: dealing it out per block gives an
edge to whoever claims just after a strike or fills empty blocks with small claims (G4).

## 3. Who gets a struck bar

Once the chain strikes a bar, someone has to receive it. The options:

| Allocation | Why not |
| --- | --- |
| **The miner only** | Pure, but normal people never take part, pools rarely use inscription-aware wallets, and bars get spent as fees. This is still what happens to *wild bars* (strikes before launch, and rounds nobody claimed) |
| **First claim after the strike** | A mempool race. Bots and miners (who order transactions) win every time |
| **Equal chance per claim** | Sybil attack: split Ð 100 into 100 claims and get 100 tickets. Weighting by melt makes splitting pointless |
| **Highest melt wins** (an all-pay auction) | No luck involved. But the richest prospector wins every bar, and small holders stop showing up |
| **Lock DOGE instead of burning it** (a "no-loss" draw: weight = coins time-locked through the round) | Nobody loses money. But it needs time-locked scripts that today's wallets can't spend from, whales play for free, and the bar no longer proves anything was paid (G6) |
| **Prospect with proof of work** | Electricity instead of DOGE. ASIC farms win everything: the bot problem again |
| **Pay the melt to the miner instead of burning it** | A miner could put its own claims in its own blocks and pay itself, playing for free. Only a burn costs everyone the same |
| **Pay the melt to a treasury or the sites** | Makes the protocol someone's business and someone's pot to trust (G11). Sites earn from mint-mark fees instead (§5) |
| **Weighted draw by DOGE burned** ✓ | Each claim's chance equals its share of the burn: sybil-proof, bot-proof, open to a Ð 1 holder, and the burn is the bar's provable cost |

## 4. Where the melted DOGE goes

The melt is burned. Every other destination puts someone in charge of a pot of money:

| Destination | Why not |
| --- | --- |
| **An operator holds it** | That operator becomes the protocol's owner (G1, G7) and a pot everyone has to trust (G11). It can be hacked, rugged or seized |
| **A pool backs the bars** (a bar redeems for its share, like a pawn shop with a guaranteed price) | Dogecoin L1 has no smart contracts, so a pool is just a multisig with keyholders: custody again. A guaranteed redemption price turns bars into receipts for a pot of money, which becomes the point of the bar, and it caps the bar's value at the pot instead of letting collectors price the story. DRC2.0 contracts can't hold or pay out L1 DOGE either: they only hold tokens deposited into them |
| **The winner gets the pot** | A plain jackpot: the pot needs a custodian until the draw, and the bar becomes a side prize |
| **The miner gets it** | Miners could claim from their own blocks for free (§3) |
| **The sites get it** | Sites would hold everyone's DOGE and become the owners; they earn from mint-mark fees instead, a fee for a service |
| **Burned** ✓ | Nobody holds anything, so there is nothing to steal, freeze, regulate as custody, or trust. Every Dogecoin holder benefits a little (supply shrinks), and every bar proves its cost forever |

**Instant exit is a market, not a protocol rule.** Anyone, a site included, can run a "pawn shop":
a standing offer to buy any silver, gold or platinum bar at a stated price, paid from its own DOGE.
That is an ordinary trading business. Users choose it, and competition between desks sets the floor.
Because bars of one metal are interchangeable apart from block and weight, they suit floor bids
better than one-of-one art. The protocol stays neutral and holds nothing.

## 5. Every rule and why

### Strikes

| Rule | Why | Alternatives we didn't take |
| --- | --- | --- |
| A bar is struck when **target ÷ PoW hash** reaches a threshold | A valid block's hash is evenly spread below its target, so a block reaches luck `k` with chance exactly `1/k`, every block, whatever the difficulty. Supply is fixed by math, not by anyone | Struck by block **height** (every 1,440th block): predictable and luckless, no story. By **hash pattern** (leading digits, palindromes): arbitrary, and not tied to the work |
| Thresholds **60 / 1,440 / 10,080 / 525,600** | Dogecoin targets one block a minute, so these are its hour, day, week and year. Anyone can remember why, and they produce 22 silver a day, 6 gold a week, 1 platinum a week and a moon every two years. **1,123,200** is 780 days: one Mars synodic period, the gap between Earth–Mars launch windows, so the top bar strikes about once per window | Powers of ten (our design C: 10⁴/10⁵/10⁶): gold weekly and moon every two years, too rare for G3, and the numbers mean nothing on Dogecoin |
| Five metals: **silver, gold, platinum, moon, Mars** | Rarity anyone grasps at a glance. "Moon" is Dogecoin's own word, and its bars are meteorite iron, the one metal that forms only in space. Mars is where Doge goes next: Dogecoin's best-known supporter is building the ships, and a bar that strikes once per Mars launch window is the grail people will talk about | Stopping at the moon: the moon stays yearly-ish, but loses the story everyone in Doge already tells. Platinum stays: it is the metal asteroid miners actually go for | Copper and bronze: too common to collect at this cadence. More tiers: thinner markets |
| **AuxPoW blocks use the parent header's scrypt hash** | Since block 371,337 that hash *is* Dogecoin's proof of work; the Dogecoin header alone isn't hashed for work | Using the Dogecoin block hash: not the work, and not scrypt |
| **History counts back to 2013** | ~100,000 silver, 3,900 gold, 632 platinum, 7 moon and 6 Mars bars already exist: an instant treasure hunt and real provenance, with no premine because nobody chose them | Starting at launch only: throws away the best story the chain already has |

### Claims

| Rule | Why | Alternatives we didn't take |
| --- | --- | --- |
| A claim is an **`OP_RETURN` whose value is burned** | Provably unspendable, and kept out of the UTXO set entirely | A burn address: unspendable only by convention, and it bloats the UTXO set forever. An inscription per claim: the junk G5 rules out |
| **Binary code `0xD5`**, then a kind byte: `0x01` plain, `0x02` with a 4-character mark | Follows the shared protocol-codes registry: one byte, nothing to misparse. The kind byte says whether a mark follows, so a note can never be mistaken for one | A text marker like `Ð:BARS`: longer and needs UTF-8 handling. Telling a mark from a note by its letters: a note starting `WOW!` would parse as a mark |
| **A claim may carry a note**, and a won bar is engraved with it | Dogecoin relays one `OP_RETURN` per transaction, so a burn with a message and a claim must be the same output. Burning to say something ("Ð 500 for the new year") is already a Dogecoin custom; now that burn is also a ticket, and if it wins, the words ride on the bar for good. The note costs nothing extra and cannot touch the draw, which reads only the striking block | Notes in a second transaction: twice the fees, and the words are not tied to the burn. No notes: claims are bare bytes nobody wants to read |
| **Minimum melt Ð 1** (子 100,000,000) | Low enough for anyone; high enough that flooding rounds with claims costs about 100 times a normal transaction fee. A round number in Dogecoin's own units | No minimum: dust claims would bloat every indexer's round lists. Higher: shuts out small holders |
| **The bar lands on output 0's first koinu** | A spendable output the prospector controls: the bar arrives in their wallet with no further transaction (the "it just shows up" experience) | A separate mint transaction after winning: an extra fee and step, and unclaimed wins pile up |
| Output 0 must be **P2PKH or P2SH, at least 子 100,000** | Address types every Dogecoin wallet understands; 子 100,000 is Dogecoin's dust limit, so the output is a real, spendable coin | Any script: bars could land on outputs no wallet can see or spend |
| **Exactly one `OP_RETURN`** per claim | One transaction, one entry; no ambiguity about which output is the melt | Several entries per transaction: harder to parse, no benefit |

### Rounds and the draw

| Rule | Why | Alternatives we didn't take |
| --- | --- | --- |
| **Every strike ends a round**, whatever its metal | A draw about every hour (G3). Every round could turn out to be the moon, so every Ð melted has the same expected value | Separate pools per metal: splits players, and gold or moon pools would sit for weeks |
| **Claims in the striking block wait** for the next round | The striking miner can't slip in a claim after seeing the winning hash | Counting them: miners could grind which claims they include |
| **Seed = sha256d(PoW hash ‖ height)**, chance by share of melt | Unknown to anyone until the block exists; the same luck that strikes the bar draws its owner | A later block's hash: just moves the same trust to a different miner. An oracle or server: not trustless |
| **The bar's weight is the round's total melt** | The losers' DOGE melts into the winner's bar: one honest number for what the bar cost the world, and the stacking people asked for | Weight = the winner's own melt: a Ð 1 winner of a Ð 5,000 round would understate what the bar took |
| **Empty rounds leave the bar wild** with the miner | Nothing is wasted or carried over; the bar exists either way | Rolling it over to the next round: rounds would stop being simple, and bars would depend on players |

### Where a bar lives, and casts

| Rule | Why | Alternatives we didn't take |
| --- | --- | --- |
| **A bar is one koinu**, moving first in, first out like an inscription | The chain can issue it without anyone inscribing anything. Indexers already track inscriptions this way | A bar as an inscription: someone has to mint each one, and wild bars couldn't exist |
| **Casts are optional** inscriptions that must sit on the bar | Art on chain (beautiful, readable by any Doginals explorer), but only for bars someone cares about. Sitting on the bar's koinu means a fake cast can't pass | Mandatory art: junk. Off-chain metadata or art drawn by the front end: not on chain, and dies with the site |
| **A 27-byte hallmark** naming metal and block | Enough to check a cast against the index; small | The old 238-byte hallmark: carried proof-of-work data that no longer exists |
| **Mint marks** registered on chain, verified when the claim pays the site's fee | Sites earn for their service and can stamp their bars, with no protocol fee and no permission needed | A protocol fee: someone's business. An allowlist of sites: not open |

## 6. Decisions

**1. The draw is weighted by melt (settled).** Every Ð melted is one more share of the chance, so a
Ð 1 holder has a real shot at a moon bar and a whale can't buy certainty. The chain runs it: no
operator, no pot, nobody earning from it, nothing to switch off. Doge Bars is permissionless
on-chain culture, and the draw is part of the fun. Highest melt wins and the no-loss lock were
weighed and rejected (§3).

**2. Forging.** Melting several bars into a higher metal would let people stack small wins. We left
it out: it creates metal the chain didn't strike, and so weakens G1 and G2. The round weight already
stacks the melt. It can be added later as its own rule if the community wants it.

**3. Name, activation height, marks and fees.** Set together by the sites that launch it.

## 7. What it costs to run

* **Strikes** need one scrypt hash per block header: about 6.5 million for the whole chain, a few
  minutes of CPU, once.
* **Won bars** are tracked from the claim output, like inscriptions. A claim's coin may be spent
  before its round ends, so the indexer follows the koinu from the claim output through those spends.
* **Wild bars** start on coinbase outputs back to 2013, so tracking them needs a full koinu (ordinal)
  index. Sites without one can still show won bars and list wild bars by block.

## 8. Verdict

Of everything we considered, design D is the only one that meets every goal together:
- **Chain-issued:** the chain issues every bar, by luck nobody can plan.
- **Scarce and frequent:** a supply fixed by Dogecoin's own clock, with a draw every hour.
- **Unbottable:** a bot's DOGE has the same chance as a person's.
- **No junk:** nothing is inscribed that nobody wants.
- **Worth tied in:** every bar proves the DOGE burned to win it.
- **Nobody holds the money:** the melt is burned, so there is nothing to trust.
