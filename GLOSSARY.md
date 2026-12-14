# jishi

A mahjong turn timer for one table of slow friends, run on a single shared phone.

## Language

**Seat**:
One of the three or four places around the table, optionally carrying a player's name. A Seat has no wind (East, South, West, North).
_Avoid_: Wind, position, slot

**Player**:
A person sitting in a Seat.
_Avoid_: User

**Hand**:
One round of play, from dealing the tiles until someone wins or the wall runs out.
_Avoid_: Round, game, match

**Dealer**:
The Player who takes the first Turn of a Hand.

**Turn**:
The span in which one Player is the one deciding, ending when they discard or when someone else Calls.
_Avoid_: Move

**Call**:
A claim of another Player's discard or a declaration that changes who is deciding: pong, chow, kong or mahjong.
_Avoid_: Interrupt, claim

**Countdown**:
The time remaining in the current Turn. There is only ever one, and each new Turn starts it again from the full Turn Length.
_Avoid_: Timer, clock

**Turn Length**:
The number of seconds each Countdown starts from, set before play from a Preset or a custom value.
_Avoid_: Time limit, duration

**Preset**:
A ready-made Turn Length offered for quick choice.

**Total Time**:
The time one Player has spent across all their Turns. Planned after the first version.
_Avoid_: Chess clock

## Relationships

- A table has three or four **Seats**, chosen before play
- A **Turn** belongs to one **Seat**; turns pass to the next Seat in mahjong order, unless a **Call** moves it to the caller
- A **Turn** has one **Countdown**, which starts from the **Turn Length**
