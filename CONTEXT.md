# Genshin Big Meet 2026

A site of small single-purpose pages that run the activities at one meetup: Genshin Big Meet 2026, where six friends who play Genshin Impact meet for a full day and evening.

## Language

### Site

**Hub**:
The landing page that links to every Activity.
_Avoid_: home, index, portal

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
The pool of 400 candidate words a Game draws its 25 Word Cards from: 300 Genshin-related (characters, places, items, terms) and 100 everyday words.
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

## Relationships

- A **Game** has exactly one **Board** and exactly one **Key**
- A **Board** has exactly 25 **Word Cards**, drawn without repeats from the **Word List**
- A **Cover Tile** is placed by hand. The **Board** never consults the **Key**
- Both **Spymasters** see the same **Key**: the one belonging to the live **Game**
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
