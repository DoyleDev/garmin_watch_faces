import Toybox.Lang;
import Toybox.Math;

function clockHour(hour as Number, military as Boolean) as Number {
    return military ? hour : (hour + 11) % 12 + 1;
}

function temperature(celsius as Numeric?, imperial as Boolean) as String {
    if (celsius == null) { return "--"; }
    var t = celsius.toFloat();
    if (imperial) { t = 1.8 * t + 32; }
    return Math.round(t).toNumber().toString() + (imperial ? "°F" : "°C");
}

function valueText(n as Number?) as String {
    return n == null ? "--" : n.toString();
}

function altitudeText(meters as Numeric?, feet as Boolean) as String {
    if (meters == null) { return "--"; }
    return Math.round(meters.toFloat() * (feet ? 3.28084 : 1.0)).toNumber().toString();
}

// Local seconds determine position. Waking or changing the time does not
// require replaying any frames. These are stylized paths, not an ephemeris.
const DEG = 0.01745329252f;
const ORBITS = [
    [27, 13, -14, 2, 85], [107, 44, -21, 1, 230],
    [154, 65, -5, 3, 215], [127, 33, 13, 720, -90]
];

function position(i as Number, seconds as Number) as [Number, Number] {
    var path = ORBITS[i];
    var t = ((seconds * path[3] % 43200) / 120.0f + path[4]) * DEG;
    var a = path[2] * DEG;
    var u = path[0] * Math.cos(t);
    var v = path[1] * Math.sin(t);
    var c = Math.cos(a);
    var s = Math.sin(a);
    return [227 + Math.round(u*c-v*s).toNumber(), 230 + Math.round(u*s+v*c).toNumber()];
}

// Gamma gains 60 degrees on Beta per hour, starting 15 degrees behind.
// They enter opposite halves of their cycle at 01:45, then alternate every 3 h.
function chaotic(seconds as Number) as Boolean {
    return (seconds + 4500) % 21600 >= 10800;
}

function remaining(seconds as Number) as Number {
    return 10800 - (seconds + 4500) % 10800;
}

function duration(n as Number) as String {
    return (n/3600).format("%02d") + ":" + ((n/60)%60).format("%02d") +
        ":" + (n%60).format("%02d");
}

function fraction(value as Numeric?, offset as Number, span as Number) as Number {
    if (value == null) { return 0; }
    var p = Math.round(100.0f * (value.toFloat()+offset) / span).toNumber();
    return p < 0 ? 0 : (p > 100 ? 100 : p);
}
