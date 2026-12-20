# Campixels

A Connect IQ watch face for the 47 mm Garmin fēnix 8. The primary target is the 454 × 454 AMOLED model. A separate 260 × 260 Solar build uses a reduced palette.

![Day and night, with example readings](preview/campixels.gif)

Cloud digits follow the watch's 12/24-hour preference. Outdoor temperature and battery percentage sit on opposite sides of the clearing. Today's steps are centered below them. An optional fourth reading adds total calories burned today and moves the steps to the lower right. Readings refresh on wake and each minute. Temperature uses the watch's units and [Garmin's cached weather](https://developer.garmin.com/connect-iq/articles/core-topics/Sensors.html). Missing data appears as two dashes. Preview values are examples.

## Install

Copy only the matching signed PRG to `GARMIN/APPS` over USB using a file manager that supports the watch, disconnect it, then select Campixels in the watch face menu. See [Garmin's side-loading guide](https://developer.garmin.com/connect-iq/connect-iq-basics/your-first-app/).

## Settings

The default blue sky runs from 06:00 through 17:59 local time. Night starts at 18:00. These hours are fixed local times, independent of GPS and sunrise. A day window can span midnight. Equal start times keep the night scene all day.

The settings in `resources/settings` control the two hours, fire animation, whether to show metrics, and the optional fourth reading (ShowCalories). For a local sideload, change the defaults in `properties.xml` before building or test changes with the simulator's App Settings Editor. Hiding the metrics enlarges the campsite.

## Build and test

Use the Garmin Connect IQ SDK and a developer key outside the repository. This project was tested with SDK 9.3.1 and Java 21 on macOS. All generated graphics and fonts are included. Run the following from the `campixels/` folder with your key path.

```sh
SDK="$(cat "$HOME/Library/Application Support/Garmin/ConnectIQ/current-sdk.cfg")"
export PATH="$SDK/bin:$PATH"
export CIQ_KEY=/path/to/developer_key.der
mkdir -p bin
monkeyc -f monkey.jungle -d fenix847mm -y "$CIQ_KEY" -l 3 -w -r -o bin/Campixels.prg
monkeyc -f monkey.jungle -d fenix8solar47mm -y "$CIQ_KEY" -l 3 -w -r -o bin/CampSolar.prg
connectiq
# Once the simulator opens
monkeydo bin/Campixels.prg fenix847mm
```

To run the tests with the simulator open, use a separate terminal with the same SDK and key environment.

```sh
monkeyc -f monkey.jungle -d fenix847mm -y "$CIQ_KEY" -l 3 -w -t -o bin/tests.prg
monkeydo bin/tests.prg fenix847mm -t
```

For changes to the art, install Pillow in your Python environment and run `python3 tools/art.py` then `python3 tools/check_art.py`. The latter checks clock clearance for every minute in both time formats, metric bounds, the Solar palette, distinct flame frames and the ambient pixel budget. Layout coordinates use 130 × 130 units. The AMOLED scene uses a 260 × 260 drawing grid in tools/detail.py and the Solar scene uses a 130 × 130 grid. Keep the metric positions in the art, checks and CampMetrics.mc aligned.

## Display and power

The installed device profiles allow 128 KiB of watch-face memory. The compiled file also contains artwork and fonts, so the file size differs from runtime memory consumption. Debug builds log memory during updates. The clock selects one of four flame tiles on Garmin's once-per-second awake tick. No extra timer or background service runs. Solar sleep uses a still flame. AMOLED always-on mode shows a gray outline clock on black, alternating between two separate areas each minute. Its maximum measured coverage is 1.52% of the round display.

See [Garmin watch-face guidelines](https://developer.garmin.com/connect-iq/articles/user-experience-guidelines/Watch_Faces.html) and [the WatchFace lifecycle](https://developer.garmin.com/connect-iq/api-docs/Toybox/WatchUi/WatchFace.html). Hardware brightness, battery impact and weather synchronization need checking on a physical watch.
