# Summit Ride

A standalone Connect IQ watch face for the fēnix 8 AMOLED 47 mm (454 × 454).

![Summit Ride at dawn, noon, dusk and night with sample readings](preview.png)

## How the ride works

The bike climbs from the left after midnight, reaches the center of the summit at local noon and descends to the right. Each minute maps to one of 327 trail positions. The slope at the two tires selects the rider's posture. The route resets at midnight.

The sky follows Garmin’s local sunrise and sunset complications independently of the route. The first hour of daylight shows dawn and the last hour shows dusk. In between, the sky is blue. The moon, headlight and taillight appear at night. If either solar time is unavailable or the pair is invalid, the face uses 6 AM and 6 PM local time. The only requested permission is `ComplicationSubscriber`.

- The 12-hour clock omits the leading zero and AM/PM. Its curves are rendered at eight times the design resolution and filtered into native, antialiased PNGs.
- The bottom row shows Garmin weather in the watch’s temperature units, total daily calories and battery percentage. Missing readings show two dashes.
- Always-on mode releases the landscape and shows a dim clock on black. It moves between two separate rows each minute.

## Build and test

Run these commands in `summit-ride/` with the Connect IQ SDK tools on your PATH, the `fenix847mm` device installed and `CIQ_KEY` pointing to a developer signing key outside the repo. Tested with SDK 9.3.1.

```sh
mkdir -p bin
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/SUMMIT.prg -r
connectiq
monkeydo bin/SUMMIT.prg fenix847mm
```

For a sideload, copy `bin/SUMMIT.prg` into `GARMIN/APPS` on the watch and safely disconnect it.

With the simulator running, check the clock, sky transitions, route and readings.

```sh
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/tests.prg -t
monkeydo bin/tests.prg fenix847mm -t
```

## Artwork

All watch resources are checked in. To regenerate them from the landscape sheet in `tools/scenes.png` and the vector drawings in `tools/build.cjs`, use Node.js with Sharp 0.35.6.

```sh
npm install --no-save --no-package-lock sharp@0.35.6
node tools/build.cjs
node tools/preview.cjs
```

The build also writes the terrain table and sprite references in `source/Trail.mc`. The preview checks placement and always-on pixel coverage for all 1,440 minutes before rendering four sample times.
