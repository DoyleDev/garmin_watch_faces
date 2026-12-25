import Toybox.Lang;
import Toybox.Math;

function clockHour(hour as Number, military as Boolean) as Number {
    return military ? hour : (hour + 11) % 12 + 1;
}

function pressureText(pascals as Numeric?) as String {
    if (pascals == null || pascals <= 0) { return "--"; }
    return Math.round(pascals.toFloat()/100.0f).toNumber().toString() + " hPa";
}

function stepText(steps as Number?) as String {
    if (steps == null) { return "--"; }
    if (steps < 1000) { return steps.toString(); }
    return (steps/1000).toString() + "," + (steps%1000).format("%03d");
}

function altitudeText(meters as Numeric?, feet as Boolean) as String {
    if (meters == null) { return "--"; }
    return Math.round(meters.toFloat() * (feet ? 3.28084 : 1.0)).toNumber().toString();
}

// Local seconds determine position. Waking or changing the time does not
// require replaying any frames. These are stylized paths, not an ephemeris.
const PERIODS = [21600,43200,14400,60];

// The three suns move along quadratic segments of Chart. Match the 640-unit
// drawing in tools/art.cjs at local 10:38:42, scaled by 454/640.
function position(i as Number, seconds as Number) as [Number, Number] {
    var period = PERIODS[i];
    var angle = (seconds-38322)%period * 6.283185307f / period;
    var p = Math.sin(angle);
    var x = 0.0f;
    var y = 0.0f;
    if (i == 0) {
        x = -108+45*p+31*p*p;
        y = -43-63*p+10*p*p;
    } else if (i == 1) {
        x = 86+38*p-6*p*p;
        y = 18-32*p-15*p*p;
    } else if (i == 2) {
        x = 90+58*p-10*p*p;
        y = -119+19*p+25*p*p;
    } else {
        x = 6*p;
        y = -2*Math.cos(angle);
    }
    return [227 + Math.round(x*0.709375f).toNumber(), 227 + Math.round(y*0.709375f).toNumber()];
}

// The fictional eras alternate every three hours, beginning at 01:45 local.
function chaotic(seconds as Number) as Boolean {
    return (seconds + 4500) % 21600 >= 10800;
}

function remaining(seconds as Number) as Number {
    return 10800 - (seconds + 4500) % 10800;
}

function duration(n as Number) as String {
    return (n/3600).format("%04d") + ":" + ((n/60)%60).format("%02d") +
        ":" + (n%60).format("%02d");
}

function fraction(value as Numeric?, offset as Number, span as Number) as Number {
    if (value == null) { return 0; }
    var p = Math.round(100.0f * (value.toFloat()+offset) / span).toNumber();
    return p < 0 ? 0 : (p > 100 ? 100 : p);
}
