# Doge Bars FAQ

The questions people ask, from first-timers, skeptics and builders. The rules are in
[spec.md](spec.md); why each one is the way it is, and what we rejected, is in
[DESIGN.md](DESIGN.md).

## The basics

**What is a Doge Bar?**
A bar of silver, gold, platinum, moon or Mars struck by Dogecoin itself. When a block's winning hash beats
its target 60, 1,440, 10,080, 525,600 or 1,123,200 times over (Dogecoin's hour, day, week and year in
blocks, and the 780 days between Mars launch windows), that block strikes a bar. About 22 silver a
day, 6 gold a week, 1 platinum a week, a moon every two years and a Mars bar every Mars window.

**What are moon and Mars bars made of?**
A moon bar is meteorite iron: metal that cooled over millions of years in space into a crosshatch
crystal (the Widmanstätten pattern) that never forms on Earth, so nobody can fake it, just like the
luck that strikes the bar. A Mars bar is Martian iron, red as the planet. Platinum is the metal
asteroid miners go for. Doge went to the moon; Mars is where it goes next.

**Yes, a Mars bar.**
The top bar strikes when a block's luck covers 780 days of blocks: one Mars synodic period, the gap
between launch windows from Earth to Mars. About six were struck since 2013, and one more comes
about every 26 months. "The Mars bar of block 6,612,480."

**Do I have to mine?**
No. Miners mine Dogecoin as they always do. You prospect: you send one transaction that melts some
DOGE (Ð 1 or more), with an optional note. When the next bar is struck, its own block picks the
winner from everyone who melted since the last one. Your chance is your share of the melt.

**How long do I wait?**
About an hour, but nobody knows exactly: the next strike could come in two minutes or in three hours.
You find out within a minute of the strike, and if you won, the bar is already in your wallet.

**What exactly do I win?**
One koinu (子, the smallest piece of a dogecoin) that is the bar, sitting on the 0.01 Ð coin your
claim sent back to you. Any Doge Bars wallet, site or explorer shows it: "Gold bar · block 6,612,480
· Ð 1,240 melted", with your note engraved on it. You can keep it, cast it (inscribe its art onto
it) and sell it.

**What does the weight on a bar mean?**
Everything melted in its round, by everyone, not just the winner's share. If ten people melt Ð 124
each and one of them wins, the bar weighs Ð 1,240. Heavier bars are drawn thicker.

## Burning

**Isn't this just fake value?**
Every part of a bar is a fact anyone can check on Dogecoin: the block that struck it, its luck, the
DOGE destroyed for it, who won it, the words on it, and every wallet it has passed through. No company
issues it, so no company can go away and take it with it; no site can freeze it; no one can print
another. Whether a bar is worth more than its melt is up to the people who want it, like any
collectible, but nothing about it is made up.

**What are my odds?**
Exact, and public. Each strike's metal comes from block luck alone: of every 10,000 strikes, about
9,583 are silver, 357 gold, 58 platinum, 0.6 moon and 0.5 Mars. Your chance to win a strike is your
melt divided by the round's total melt. Sites show both before you melt. Lose, and your melt
becomes copper ore.

**I burned DOGE with a message before launch. Does it count?**
No. Only claims count: a burn whose message starts with the Doge Bars code (`d5`), sent from the
activation height on. Otherwise every old burn, accidental or for another protocol, would be in the
draw without anyone choosing it. Your earlier burn is still on chain forever, and burn boards still
show it. From launch, sites like TagTube can make any burn of Ð 1 or more a claim with one checkbox.

**Isn't burning DOGE a waste?**
It is the point. A bar is worth something for the same reason a block is: it provably cost something
real to make. A free bar would be worth nothing. The weight on every bar is public proof of what the
community put into it.

**Who gets the burned DOGE?**
Nobody, ever. It goes to an `OP_RETURN` output, which no key can spend. No team, no treasury, no
miner, no pool. That is why nobody can rug you: nobody ever holds the money.

**Doesn't it hurt Dogecoin?**
Dogecoin creates about 14.4 million new DOGE every day, around 5.2 billion a year, forever. If every
hourly round melted Ð 1,000, that is about Ð 24,000 a day, under 0.2% of what miners create. Every
melt makes everyone else's DOGE very slightly scarcer. It is a gift to every holder.

**Why not send the melt to the miners, or a pool, or the builders?**
To miners: a miner could put its own claims in its own blocks and pay itself, playing for free while
everyone else pays. To a pool or the builders: then someone holds the money, and the whole game
depends on trusting them. A burn costs everyone exactly the same and trusts no one.

**Do I have to burn to own one?**
No. Buy one from someone who won. Burning is only how new bars come into the world.

**What if I never win?**
You still get copper. Every claim that doesn't win becomes copper ore on your address, one ore per
Ð melted. When you have Ð 100 of ore, you can forge it into a copper bar with your own engraving.
A copper bar is a real bar: it sits in your wallet, moves like any bar, and can be cast and sold.
Ore itself cannot be sent or traded, so nobody can farm it, rent it or flood a market with it.

**Why isn't copper dropped every block, like the chain strikes the others?**
Because bots would win it. Dealing copper out per block rewards whoever claims right after a strike,
or whoever fills empty blocks with tiny claims. Ore is just your melt, whenever you sent it and
however you split it, so a person and a bot with the same DOGE get exactly the same copper.

**Isn't this just a lottery?**
It is a contest with a collectible at the end. You play against the other prospectors, not a house:
nobody takes a cut of the melt, so there is no house edge going to anyone. Over time a round's melt
tends toward what bars are worth to the people playing, so the melt is the crowd's own price for new
bars. Most rounds strike silver; some strike gold; once in a Mars window one strikes Mars, and it can land on a
Ð 1 claim.

## Fair play

**Can bots win?**
No more than people. Nobody can predict which block strikes, so there is no moment to snipe and no
speed race. Splitting DOGE across many claims gives exactly the same chance as one claim of the same
total. A bot has the same odds per Ð as you.

**Can whales win everything?**
A whale who melts 90% of a round has a 90% chance, and paid nine times what everyone else did
combined for it. No discount, no edge beyond their share, and the other 10% of the time a small
claim takes the bar. And the whale's DOGE is burned too.

**Can a miner cheat?**
The striking block's hash both strikes the bar and picks the winner, and the miner only learns that
hash by finding the block. Claims in the striking block wait for the next round, so the miner cannot
slip one in after seeing it. Throwing the block away costs Ð 10,000 plus fees and does not redraw
the bar: the strike is simply gone, and the next one is almost always silver. Withholding can never
win a miner a gold, moon or Mars bar it lost.

**Can the site I use cheat?**
No. The site builds an ordinary transaction that your wallet shows you before you sign, and the draw
is pure arithmetic on chain data. Every indexer gets the same winner. A site cannot change your odds,
take your melt or move your bar.

**What if indexers disagree?**
They cannot, if they follow the spec: strikes, rounds and draws are functions of the chain, and the
reference code ships with test vectors any indexer can run. Indexers publish state fingerprints so
anyone can check they agree.

**What about reorganizations?**
A bar follows its block. If a reorganization removes the striking block, the bar goes with it and
the round stays open. Wallets and markets treat a bar as settled 6 blocks after its strike.

**Can someone sell me a fake bar?**
Art can be copied; a bar cannot. A bar is a specific koinu that indexers track from the block that
struck it, and a cast is only real if it is the first one sitting on that koinu. Markets show the
verified bar, not a lookalike.

## Notes and engravings

**What can I write?**
Up to 78 bytes of anything: a greeting, a joke, a name, a call. It rides on chain with your melt,
and if your claim wins, it is engraved on the bar for good. You write the inscription before anyone
knows the metal: if luck lands Mars on it, your words are on one of the rarest objects on Dogecoin.

**Does the bar show who won it?**
Yes, as history, not ownership. The address that won it is lettered along the bar's rim, the way a
coin carries lettering on its edge: "prospected by D8vF…xK7m". It never changes when the bar is
sold, the same way a first owner or a famous signature stays part of a collectible's story. Sites
show the winner's live @handle or name beside the address; the art keeps the address, because a
handle can change hands and a bar is forever. Want your name on the bar itself? Put it in your note.

**Can an engraving be changed or removed?**
No. It is chain data. A site may choose not to display one it finds offensive, but the engraving
stays on the bar, and every other site still sees it.

**Can a note fake a bar's value or metal?**
No. Notes are shown as plain quoted text, apart from the bar's real values, with any characters that
could reorder or hide text removed.

## Collecting and trading

**Who makes the bar's inscription? Who pays?**
Nobody, until the owner wants to. An uncast bar is already yours, and sites draw it from chain data.
Casting inscribes the bar's art onto the bar's own koinu, paid by the owner: about 3 KB, because the
art reuses the Kabosu face already inscribed on Dogecoin. Once cast, every Doginals explorer and NFT
market can show and trade it, even ones that have never heard of Doge Bars.

**What do the stamps and "999.9" on a bar mean?**
The tile is the bar's element, as on bullion: Ag for silver, Au for gold, Pt for platinum, Fe·Ni
for the meteorite-iron moon, Fe for Mars, Cu for copper. The number under it is the bar's
**fineness**, and it comes from the chain: how deep its luck went into its metal, from 900.0 just
past the line to 999.9 a hair short of the next metal. A 999.9 gold bar nearly struck platinum, and
about one silver bar a year is that fine. It's the bar's luck said another way, so nobody can fake it.

**So it is an NFT collection?**
A collection with no creator. Nobody decides what is in it: an inscription is a Doge Bar only if it
is the first cast sitting on a real bar's koinu, and every indexer agrees on that list. Nobody can
add a bar, print more, or take one away. The traits come from the chain: metal, block, luck, weight,
engraving and mint mark.

**Why would anyone pay for one?**
Fixed supply set by mathematics, a public price paid to nobody, a moment in Dogecoin's history, and
often words someone chose for it. A gold bar engraved "much wow 2027" from the first block of the
year, or the only Mars bar of a launch window, is a story anyone can verify.

## For sites, wallets and indexers

**Can my site charge for this?**
Yes. Register a mint mark with your own fee; every claim sent through your site pays it in the same
transaction, and every bar won through you carries your mark forever. The fee is a floor: charge
more however you like. The melt itself is untouched and never yours. Sites also earn from trading
and casting.

**Why would anyone run an indexer?**
Because the sites that run them earn from claims, trades and casts, and they need an index to do any
of that. It is cheap: one lane next to a Doginals index, a one-time header scan, a handful of claims
per block. The rules are small and finished at launch, so there is little to maintain.

**Can I fork it and send the melt to myself?**
You can fork anything. You would get a different, less trusted set of bars, and collectors value the
real set. The melt going to nobody is what makes the bars worth collecting.

**Who owns Doge Bars?**
Nobody. The spec is CC0, the reference indexer is open source, and the chain does the minting. Any
site, wallet or indexer may honor bars. More sites means more prospectors, bigger rounds and heavier
bars, which is good for everyone already holding one.
