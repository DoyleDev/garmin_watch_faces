# Trisolaris

An unofficial watch face inspired by *The Three-Body Problem*, built for the 454 × 454 fēnix 8 47 mm AMOLED.

[![Trisolaris with sample readings](preview.png)](orbit.gif)

[See twelve hours of motion](orbit.gif). The preview samples each five-minute interval at a different second to make the planet visible.

## Reading the sky

The gold sun completes an orbit in six hours, the red sun in twelve and the blue sun in four. The little copper planet makes a lap each minute and sometimes passes behind a sun. Local time sets all four positions, so waking the screen immediately restores the scene.

These are stylized elliptical paths. The blue sun gains 60 degrees of orbital phase per hour on the red sun. When the difference is between 90 and 270 degrees the face shows **Chaotic Era** in amber. **Stable Era** appears in blue for the other half of the cycle. The countdown marks the next switch, starting at 1:45 AM and repeating every three hours in local time. Each segment above the era label represents ten minutes remaining.

## Display and readings

The clock follows the watch’s 12/24-hour setting and shows seconds, weekday, date, battery percentage and Garmin’s battery estimate in days when available. Always-on mode uses a dim clock on black, alternating between two rows each minute.

| Edge | Value | Arc scale |
| --- | --- | --- |
| Upper left | Heart rate | 0–200 bpm |
| Lower left | Steps | Daily goal, or 10,000 if unavailable |
| Upper right | Weather temperature | −20 to 40 °C |
| Lower right | Altitude | 0–4,000 m |

The face uses device units for the readings. It checks heart rate every five seconds while awake and refreshes the other readings each minute or on wake. Missing data shows dashes. The only requested permission is `ComplicationSubscriber` for heart rate and altitude.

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

The watch assets are checked in. The generator uses Node.js, Sharp, DIN Alternate, Arial Narrow and Hiragino Sans GB. The preview uses sample values and approximates the device’s radial text.

```sh
npm install --no-save --no-package-lock sharp@0.35.6
node tools/art.cjs
node tools/check.cjs --gif
```

The check script tests all 86,400 local clock seconds for disk clearance and countdown transitions, and checks the edges of the digit strips. Omit `--gif` to skip rendering the time-lapse.
