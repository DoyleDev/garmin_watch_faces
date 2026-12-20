# Campixels Painted

A separate Connect IQ watch face for the 454 × 454 fēnix 8 AMOLED. It has its own application ID and can coexist with Campixels. The preview uses sample readings.

![Day and night preview](preview.png)

Temperature comes from Garmin weather, battery shows the current percentage, and the flame shows total calories burned today from ActivityMonitor.Info.calories. This includes active and resting calories. The three readings refresh each minute and on wake. They can be hidden together.

The daytime scene runs from 06:00 to 17:59 local time by default. These hours are configurable. The clock uses the watch's time format. The four fire frames advance once per second while awake. Ambient mode uses the original shifting outline clock on black.

## Build

Use the SDK and signing key environment described in the [Campixels README](../README.md). Run these commands from the `campixels/` folder that contains `painted.jungle`.

```sh
mkdir -p bin
monkeyc -f painted.jungle -d fenix847mm -y "$CIQ_KEY" -l 3 -w -r -o bin/CAMPART.prg
```

Copy CAMPART.prg to GARMIN/APPS, disconnect and select Campixels Painted. For custom sideload defaults edit painted/resources/properties.xml before compiling. The original monkey.jungle continues to build the classic version.

## Artwork

The prepared PNGs are included. To regenerate them from the two source sheets in tools/painted, use Node.js with sharp 0.35.6. The second script checks the round-screen clearance for the widest clock and readings and renders the previews.

```sh
node tools/painted/build.cjs
node tools/painted/preview.cjs
```

Keep the PaintedName resource in the painted build. CampixelsView checks for that resource to select the painted clock and campsite layout. The original watch face uses its own resources and settings.
