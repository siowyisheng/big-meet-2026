# Genshin Big Meet 2026

A site of small single-purpose pages that run the activities at one meetup: Genshin Big Meet 2026, where six friends who play Genshin Impact meet for a full day and evening.

## Language

### Site

**Hub**:
The landing page that links to every Activity.
_Avoid_: home, index, portal

**Player Name**:
The name a person goes by on this site, chosen once per phone or browser and used by every Activity.
_Avoid_: username, nickname

**Teyvat Circuit Standings**:
The event-wide tally shown beside the Activities on the Hub: one entry per person, kept by hand by the organiser across the whole Big Meet. Its names are typed by the organiser, not taken from Player Names, so people who don't turn up can be left off.
_Avoid_: Score (that is Jeopardy), Stash (that is Fontaine Betting Battle), leaderboard

**Activity**:
One self-contained page (or a small set of pages) that runs one thing we do at the meetup.
_Avoid_: app, SPA, game (an Activity may not be a game)

### Codenames

**Game**:
One Board paired with its one Key. Exactly one Game is live at a time; starting a New Game replaces it.
_Avoid_: round, match, session

**Board**:
The 25 Word Cards of the live Game, shown large on the shared laptop, with the Cover Tiles that have been placed on them.
_Avoid_: grid, table

**Word Card**:
One of the 25 positions on the Board, showing one word drawn from the Word List.
_Avoid_: card (alone), cell

**Word List**:
The pool of 400 candidate words a Game draws its 25 Word Cards from: 300 Genshin-related (characters, places, items, terms), each a single word, and 100 everyday words.
_Avoid_: dictionary, deck

**Cover Tile**:
A colored tile the laptop operator drags onto a Word Card once its identity is revealed. One of four kinds: Red, Blue, Neutral, Assassin. The tray holds exactly the counts the Key calls for.
_Avoid_: agent card, token, marker

**Key**:
The secret assignment of a kind (Red, Blue, Neutral, Assassin) to every Word Card in a Game, plus which team starts. Seen only by the Spymasters.
_Avoid_: answer key, map, key card

**Spymaster**:
The player on each team who sees the Key and gives clues. Both Spymasters read the same Key.
_Avoid_: clue giver, captain

**Starting Team**:
The team (Red or Blue) chosen at random each Game to go first; it has 9 Word Cards, the other team 8. There are also 7 Neutral and 1 Assassin.

### Genshin Jeopardy

**Host**:
The person running Genshin Jeopardy from the laptop: picks Clues, starts the timer, judges Responses. Not a Contestant.
_Avoid_: quizmaster, admin

**Contestant**:
A player buzzing in from their phone. Each has a color, assigned on joining, and a Score.
_Avoid_: player (too broad), team

**Category**:
One column of a Clue Board, e.g. *Vision Wielders*.
_Avoid_: topic

**Clue**:
What is shown on screen for one Category and Value: exactly one of a text, an image, or an audio clip.
_Avoid_: question

**Response**:
The correct answer to a Clue, written by the Host. Shown on screen once someone answers correctly.
_Avoid_: answer key, solution

**Value**:
What a Clue is worth, in Mora: 1–5 million in Round 1, 2–10 million in Round 2.

**Clue Board**:
The grid of 6 Categories by 5 Values for one Round.
_Avoid_: board (that is Codenames), grid

**Round**:
Genshin Jeopardy has Round 1 and Round 2, each with its own Clue Board. The Host moves to Round 2 by hand.
_Avoid_: confusing with a Trapwords Round, which is two Turns

**Buzz**:
A Contestant pressing their phone's button to claim the right to respond. The first Buzz after the Host starts the timer wins.

**Buzz Timer**:
How long Contestants have to Buzz once the Host starts the timer: 5, 10, 15 or 30 seconds, set by the Host between Clues. The Responder then always has 5 seconds to answer.

**Lockout**:
The quarter-second a Contestant's button stays disabled after buzzing before the Host started the timer.

**Score**:
A Contestant's Mora total. Rises by the Value on a correct Response; a wrong Response costs nothing. Only the Host's manual adjustment can take it below zero.
_Avoid_: money, points

### Fontaine Betting Battle

**Fontaine Betting Battle**:
The number-guessing and betting Activity, played as Battles.
_Avoid_: Wits & Wagers

**Battle**:
One play-through: 7 Questions, everyone starting at a 0 Stash; the biggest Stash at the end wins, and equal Stashes share the win. A new Battle uses the next 7 unplayed Questions.
_Avoid_: game (too broad), match

**Player** (Fontaine Betting Battle):
Someone guessing and betting from their phone. Each gets a color on joining. Not the Host.
_Avoid_: Contestant (that is Jeopardy)

**Host** (Fontaine Betting Battle):
The person at the laptop who moves the Battle from one step to the next. Not a Player. Nothing moves on a timer.

**Question**:
A text question, written ahead of time on the authoring page, usually with its Answer. One written without an Answer gets it from the Host at the reveal. A Battle plays unplayed Questions in list order; the Host can skip one, and the next unplayed one takes its place.
_Avoid_: Clue (that is Jeopardy)

**Played**:
A Question that has been shown on the TV, including one that was skipped or replaced, or that the organiser marked Played to retire it. Played Questions are not picked by any Battle. The organiser can mark any Question unplayed again, except the one on the TV now.

**Replacement Question**:
A Question the Host types on the spot to use instead of the one on screen, before Guesses are shown. It has no Answer until the Host enters one at the reveal. The Question it replaced counts as Played.

**Answer**:
The true number for a Question: a whole number from 0 to 1 billion. Hidden until the reveal. A Question with no Answer yet (written without one, or a Replacement Question) gets it from the Host at the reveal; it is not saved back to the authoring page.
_Avoid_: Response (that is Jeopardy), solution

**Guess**:
The number one Player enters on their phone for a Question: a whole number from 0 to 1 billion.
_Avoid_: answer (that is the true number)

**Slot**:
One space on the betting board. It holds a Guess, or several Players' identical Guesses, and pays more the further it is from the middle. The leftmost Slot, **Smaller than all**, holds no Guess and wins when every Guess is over the Answer.
_Avoid_: space, column

**Odds**:
What a Slot pays: 2:1 in the middle, then 3:1, 4:1 and 5:1 going outward; Smaller than all pays 6:1.

**Bet Marker**:
One of the two free markers each Player places on Slots every Question. Markers always come back after the Question; Mora can be stacked on one.
_Avoid_: chip, token

**Bet**:
A Bet Marker on a Slot, plus any Mora stacked on it.
_Avoid_: wager (fine in speech, but Bet in the app)

**Winning Slot**:
The Slot holding the closest Guess that is not over the Answer; Smaller than all if every Guess is over.

**Stash**:
A Player's Mora total, shown on the board at all times. Starts at 0 each Battle. Rises from Bets on the Winning Slot and from having written the winning Guess; falls by Mora lost on other Slots.
_Avoid_: score (that is Jeopardy), money, bank

## Relationships

- A **Game** has exactly one **Board** and exactly one **Key**
- A **Board** has exactly 25 **Word Cards**, drawn without repeats from the **Word List**
- A **Cover Tile** is placed by hand. The **Board** never consults the **Key**
- Both **Spymasters** see the same **Key**: the one belonging to the live **Game**
- In Genshin Jeopardy, a **Contestant** who responds wrongly cannot **Buzz** again on that **Clue**
- In Fontaine Betting Battle, a Player may put both Bet Markers on any Slots, including the same Slot or someone else's Guess
- In Fontaine Betting Battle, a Bet can only stack Mora the Player has in their Stash
- In Trapwords, each team writes the **Traps** for the **Secret Word** the other team must guess
- A **Secret Word** has exactly as many **Traps** as the guessing team's **Floor** number

## Example dialogue

> **Dev:** "When someone presses New Game, do the Spymasters' phones need to rescan anything?"
> **Domain expert:** "No. The Key page always shows the Key of the live Game, so they just see it change."

### Trapwords

**Team Mondstadt** / **Team Liyue**:
The two teams in Trapwords. Team Mondstadt always guesses first.
_Avoid_: Team Pyro / Team Hydro (those are Codenames teams)

**Team Room**:
A team's own mobile page, opened on each of that team's phones. Shows the Secret Word the *other* team must guess, and that word's Traps.
_Avoid_: room (alone), lobby

**Floor**:
One of the four stages on the TV board, called Floor 3, 6, 9 and 12. The number is how many Traps a team faces while on it. Floor 3 shows a hilichurl, 6 an Abyss Mage, 9 an Eremite, 12 the Perpetual Mechanical Array. Floors have no other names.
_Avoid_: room, chamber, level

**Position**:
The Floor a team is currently on. Both teams start on Floor 3; clearing a Floor moves the team up to the next.

**Secret Word**:
The word a team is trying to guess. Drawn at random from the simpler, easy-to-describe Genshin words of the Word List; known to the opposing team and to the guessing team's Cluegiver only.
_Avoid_: target, answer

**Trap**:
A forbidden word written by the opposing team for a Secret Word. If the Cluegiver says one, the attempt fails. A Secret Word gets as many Traps as the guessing team's Floor number.
_Avoid_: banned word, taboo

**Cluegiver**:
The one player on the guessing team who sees the Secret Word (but not its Traps) and describes it to teammates.
_Avoid_: Spymaster (that is Codenames), clue giver

**Judge**:
The one player on the opposing team who records the guessing team's wrong guesses, correct guess, or Trap during a Turn. Nobody else can record them.
_Avoid_: referee, scorer

**Turn**:
One team's go: its Cluegiver starts a timer and describes the Secret Word; the team has up to 5 wrong guesses. Ends as Cleared (correct guess), Trapped (Cluegiver said a Trap), or Failed (5 wrong guesses or time ran out).
_Avoid_: round (that is both teams' Turns), attempt

**Round**:
Team Mondstadt's Turn followed by Team Liyue's Turn.

**Clear Time**:
Seconds from the start of a Turn to its correct guess. Only used to decide the winner when both teams clear Floor 12 in the same Round.

**Trapwords Game**:
Everything from both teams starting on Floor 3 until one team wins. Starting a new one resets both Positions.
_Avoid_: match, run
