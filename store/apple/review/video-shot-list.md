# Filming the App Review video

Apple asked for a video, filmed on a physical iPhone, of the app writing and reading a card and the machine taking that card. A screen recording does not count. Film with a second phone or camera.

## Have ready
- An iPhone with NFC and build 1.0.2 (4) installed from TestFlight
- A second phone or camera, held steady in landscape
- A working Bonaverde Berlin: plugged in and pulsing white, tank at 600 ml, roasting chamber, air filter and drawer seated
- 50 g green beans
- At least three blank MIFARE Ultralight EV1 cards (chip MF0UL11)
- Nothing private in the frame: no faces, mail or addresses

## Test one card first
No iPhone has written a card for a real Berlin yet.
1. In the app, open More and hold the Rinse card button. Hold a blank card flat on the top back of the iPhone until it buzzes.
2. Put the card in the Berlin and press the round button. A green light means it was read.

If it fails:
- **The app shows an error:** note its exact words, try another blank card and hold it still.
- **Red light with one beep:** check the chamber, filter and drawer, wait for white and scan again. Read the card back with What's on this card?.
- **Still refused:** write the same card with the Android version. If that card works and the iPhone card does not, stop and file an issue with the app's words and the light you saw. A fix needs a new build before filming.
- **Neither works:** the card is probably the wrong chip.

## One take, about a minute

| # | Shot | Must be visible | About |
|---|------|-----------------|-------|
| 1 | iPhone, blank card and the Berlin together | Machine light white | 5 s |
| 2 | Open Berlin Airlift from the Home Screen | A real iPhone | 5 s |
| 3 | Roast, grind and brew, then Half Pot. Tap Write a card and hold the card to the top back | The done screen | 15 s |
| 4 | Tap What's on this card? and hold the same card | The card's drink | 10 s |
| 5 | Put the card in the Berlin and press the round button | Green light, then roasting starts | 20 s |

Upload it as an unlisted video, then fill in the DEMO VIDEO part of [notes.txt](notes.txt) and the bracketed sentence in [reply-1.0.2.txt](reply-1.0.2.txt) with what the video really shows.
