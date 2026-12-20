import Toybox.Lang;
import Toybox.Math;

const DAWN = 0;
const DAY = 1;
const DUSK = 2;
const NIGHT = 3;

function hour12(h as Number) as Number {
    return (h + 11) % 12 + 1;
}

// Garmin supplies solar events in seconds after local midnight.
// The first and last hour of daylight have their own palette.
function skyAt(seconds as Number, rise as Number?, setting as Number?) as Number {
    if (rise == null || setting == null || rise < 0 || rise >= 86400 ||
        setting < 0 || setting >= 86400 || rise == setting) {
        rise = 21600;
        setting = 64800;
    }
    var elapsed = (seconds - rise + 86400) % 86400;
    var daylight = (setting - rise + 86400) % 86400;
    if (elapsed >= daylight) { return NIGHT; }
    var remaining = daylight - elapsed;
    if (elapsed < 3600 && elapsed < remaining) { return DAWN; }
    if (remaining <= 3600) { return DUSK; }
    return DAY;
}

// Move a little faster across the level summit. The clock, not the solar
// window, sets the rider's position. The daily reset happens at midnight.
function trailIndex(minute as Number) as Number {
    var t = minute < 720 ? 720 - minute : minute - 720;
    var distance = t <= 360 ? (t * 104 + 180) / 360 :
        104 + ((t - 360) * 59 + 180) / 360;
    return minute < 720 ? 163 - distance : 163 + distance;
}

function temperature(celsius as Numeric?, imperial as Boolean) as String {
    if (celsius == null) { return "--"; }
    var v = celsius.toFloat();
    if (imperial) { v = v * 1.8 + 32; }
    return Math.round(v).toNumber().toString() + "°";
}

function energy(value as Number?) as String {
    if (value == null) { return "--"; }
    if (value > 99999) { return (value / 1000).toString() + "K"; }
    return value.toString();
}
