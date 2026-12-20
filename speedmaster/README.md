# Speedmaster

An unofficial recreation of the classic Omega Speedmaster Professional dial for the fēnix 8 AMOLED 47 mm (454 × 454). The outer tachymeter is omitted to give the dial more room. No app permissions are required.

![Dial at 10:08 with the stopwatch at 37 seconds](preview.png)

## Reading the face

- The broad white hands show local time. The left subdial shows running seconds while the display is awake.
- The central arrow measures elapsed seconds. It rests at 12 when reset. The right register counts 30 minutes per revolution and the bottom register counts 12 hours.
- Hold the right register to start, pause or resume. Hold the lower register while paused to reset. These controls use [Garmin’s watch face long-press event](https://developer.garmin.com/connect-iq/api-docs/Toybox/WatchUi/WatchFaceDelegate.html#onPress-instance_function).
- Always-on mode shows only dim hour marks and two hands. A running chronograph continues to count while the display is asleep.

Timing uses whole seconds from the system clock. It wraps after 12 hours and can be affected by clock corrections. Saved start and elapsed times persist when the face reloads.

## Building

From `speedmaster/`, use Connect IQ SDK 9.3.1 with the `fenix847mm` device installed. Set `CIQ_KEY` to a developer key outside the repository.

```sh
mkdir -p bin
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/SPEEDM.prg -r
connectiq
monkeydo bin/SPEEDM.prg fenix847mm
```

For a local install, copy `bin/SPEEDM.prg` to `GARMIN/APPS` on the watch and disconnect safely.

The dial and hand geometry are checked in. To regenerate them and the preview from the vector artwork, use Node.js with Sharp.

```sh
npm install --no-save --no-package-lock sharp@0.35.6
node tools/dial.cjs
```

## Tests

With the simulator running, run the clock and chronograph tests.

```sh
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/tests.prg -t
monkeydo bin/tests.prg fenix847mm -t
```

The tests exercise coordinates directly. On the physical watch, verify that a long press reaches each control, that the central hand stops and resumes, and that reset works only when paused.
