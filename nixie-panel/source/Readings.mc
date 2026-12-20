import Toybox.Weather;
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

// Match current conditions to the compact symbols in the upper window.
function skyIndex(c as Number?, hour as Number) as Number {
    var night = hour < 6 || hour >= 18;
    if (c == null || c == Weather.CONDITION_UNKNOWN) { return 0; }
    switch (c) {
        case Weather.CONDITION_CLEAR:
        case Weather.CONDITION_FAIR:
            return night ? 8 : 1;
        case Weather.CONDITION_PARTLY_CLEAR:
        case Weather.CONDITION_MOSTLY_CLEAR:
        case Weather.CONDITION_PARTLY_CLOUDY:
        case Weather.CONDITION_THIN_CLOUDS:
            return night ? 9 : 2;
        case Weather.CONDITION_RAIN:
        case Weather.CONDITION_SCATTERED_SHOWERS:
        case Weather.CONDITION_LIGHT_RAIN:
        case Weather.CONDITION_HEAVY_RAIN:
        case Weather.CONDITION_LIGHT_SHOWERS:
        case Weather.CONDITION_SHOWERS:
        case Weather.CONDITION_HEAVY_SHOWERS:
        case Weather.CONDITION_CHANCE_OF_SHOWERS:
        case Weather.CONDITION_CLOUDY_CHANCE_OF_RAIN:
        case Weather.CONDITION_DRIZZLE:
        case Weather.CONDITION_UNKNOWN_PRECIPITATION:
            return 4;
        case Weather.CONDITION_SNOW:
        case Weather.CONDITION_WINTRY_MIX:
        case Weather.CONDITION_HAIL:
        case Weather.CONDITION_LIGHT_SNOW:
        case Weather.CONDITION_HEAVY_SNOW:
        case Weather.CONDITION_LIGHT_RAIN_SNOW:
        case Weather.CONDITION_HEAVY_RAIN_SNOW:
        case Weather.CONDITION_RAIN_SNOW:
        case Weather.CONDITION_ICE:
        case Weather.CONDITION_CHANCE_OF_SNOW:
        case Weather.CONDITION_CHANCE_OF_RAIN_SNOW:
        case Weather.CONDITION_CLOUDY_CHANCE_OF_SNOW:
        case Weather.CONDITION_CLOUDY_CHANCE_OF_RAIN_SNOW:
        case Weather.CONDITION_FLURRIES:
        case Weather.CONDITION_FREEZING_RAIN:
        case Weather.CONDITION_SLEET:
        case Weather.CONDITION_ICE_SNOW:
            return 5;
        case Weather.CONDITION_THUNDERSTORMS:
        case Weather.CONDITION_SCATTERED_THUNDERSTORMS:
        case Weather.CONDITION_CHANCE_OF_THUNDERSTORMS:
            return 6;
        case Weather.CONDITION_FOG:
        case Weather.CONDITION_HAZE:
        case Weather.CONDITION_WINDY:
        case Weather.CONDITION_HAZY:
        case Weather.CONDITION_MIST:
        case Weather.CONDITION_TORNADO:
        case Weather.CONDITION_HURRICANE:
        case Weather.CONDITION_TROPICAL_STORM:
        case Weather.CONDITION_SQUALL:
            return 7;
    }
    return 3;
}
