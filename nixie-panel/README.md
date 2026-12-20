# Nixie Panel

A self-contained Connect IQ watch face for the 454 × 454 fēnix 8 47 mm AMOLED. It has its own app ID and installs alongside Nixie Dial.

![Nixie Panel with example readings](pair.png)

## Use

Copy NIXPANEL.prg to GARMIN/APPS, safely disconnect and select Nixie Panel. The time follows your 12/24-hour preference. Four tubes stay lit while awake. The two amber lights are the clock separator. The bottom wheel advances once per second. Always-on mode shows dim amber digits on black and changes their position every minute.

| Area | Reading |
| --- | --- |
| Upper left | Total calories burned today and Body Battery |
| Top center | Garmin weather, temperature, weekday and date |
| Upper right | Elevation in your watch units and floors climbed today |
| Lower left | Heart rate in bpm, with the arc spanning 0–200 |
| Lower center | Steps today and seconds |
| Lower right | Watch battery percentage |

The app uses Garmin's ComplicationSubscriber permission to read existing Body Battery, elevation and heart rate data. Missing values appear as dashes. The face reads heart rate every five seconds while awake and refreshes other metrics on wake and at the minute change. Clear and partly cloudy weather symbols switch to a moon from 18:00 until 06:00 local time. The weekday labels are in English.

## Build and test

Run from this folder with the Connect IQ SDK on PATH and CIQ_KEY set to a developer signing key outside the repository. Tested with SDK 9.3.1 and Java 21.

```sh
mkdir -p bin
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/NIXPANEL.prg -r
monkeyc -d fenix847mm -l 3 -w -f monkey.jungle -y "$CIQ_KEY" -o bin/tests.prg -t
connectiq
# After the simulator opens
monkeydo bin/tests.prg fenix847mm -t
monkeydo bin/NIXPANEL.prg fenix847mm
```

All compiled input artwork is included. To regenerate it, use Node.js with sharp 0.35.6 and the Arial font available. Run `node tools/build.cjs` and then `node tools/preview.cjs`. The preview script also checks that the elevation units and five-digit readings clear both the inner divider and the outside edge.
