# Trisolaris

An unofficial watch face inspired by *The Three-Body Problem*, built for the 454 × 454 fēnix 8 47 mm AMOLED.

[![Trisolaris with sample readings](preview.png)](orbit.gif)

[See twelve hours of motion](orbit.gif). The preview samples each five-minute interval at a different second to make the planet visible.

## Reading the sky

The Red Coast radar shows three suns moving along sections of the plotted tracks. Gold repeats every six hours, red every twelve and orange every four. The small blue planet circles the center once a minute. Local time sets all four positions, so waking the screen immediately restores the scene. The alignment in the preview occurs at 10:38:42.

The countdown runs to the next change between **Stable Era** and **Chaotic Era**, starting at 1:45 AM and repeating every three hours in local time. Four hour digits keep the countdown aligned as the seconds change. The top gauge, divergence and Lyapunov text are fictional indicators that switch with the era. The Red Coast coordinates and distance are fixed artwork.

## Display and readings

The clock follows the watch’s 12/24-hour setting and shows seconds below the weekday and date. Always-on mode uses a dim hour and minute display on black, alternating between two rows each minute.

| Edge | Value | Scale or unit |
| --- | --- | --- |
| Left | Steps | Arc shows progress to the daily goal, or 10,000 if unavailable |
| Right | Heart rate | Arc spans 0–200 bpm |
| Lower left | Sea-level pressure | hPa |
| Lower right | Altitude | Meters or feet per device settings |

The face checks heart rate every five seconds while awake and refreshes the other readings each minute or on wake. Missing data shows dashes. The only requested permission is `ComplicationSubscriber` for heart rate, pressure and altitude.

## Build and test

Use Connect IQ SDK 9.3.1 with the `fenix847mm` device installed. Run from `trisolaris/` and set `CIQ_KEY` to your signing key outside the repo.

```sh
mkdir -p bin
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/TRISOL.prg -r
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/tests.prg -t
connectiq
# Once the simulator is ready
monkeydo bin/tests.prg fenix847mm -t
monkeydo bin/TRISOL.prg fenix847mm
```

To sideload, copy `bin/TRISOL.prg` into `GARMIN/APPS`, disconnect safely, then select Trisolaris.

## Rebuild the artwork

The watch assets are checked in. The generator uses Node.js, Sharp, DIN Alternate, Arial Narrow and Hiragino Sans GB. The preview uses sample values and approximates the device’s radial text and date font.

```sh
npm install --no-save --no-package-lock sharp@0.35.6
node tools/art.cjs
node tools/check.cjs --gif
```

The check script tests all 86,400 local clock seconds for disk clearance and countdown transitions, and checks the edges of the digit strips. Omit `--gif` to skip rendering the time-lapse.
