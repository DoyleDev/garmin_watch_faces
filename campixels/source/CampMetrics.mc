import Toybox.ActivityMonitor;
import Toybox.Application.Properties;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.WatchUi;
import Toybox.Weather;

function metricCount(value as Number?) as String {
    if (value == null) { return "--"; }
    if (value > 99999) { return (value / 1000).toString() + "K"; }
    return value.toString();
}

function metricTemperature(value as Numeric?, fahrenheit as Boolean) as String {
    if (value == null) { return "--"; }
    var temp = value.toFloat();
    if (fahrenheit) { temp = temp * 1.8 + 32; }
    return Math.round(temp).toNumber().toString() + (fahrenheit ? "°F" : "°C");
}

class CampMetrics {
    private var _painted as Boolean;
    private var _font as FontType;
    private var _showCalories as Boolean;
    private var _temp as BitmapType;
    private var _battery as BitmapType;
    private var _boot as BitmapType?;
    private var _flame as BitmapType?;
    private var _lastMinute as Number = -1;
    private var _values as Array<String> = [];

    function initialize(painted as Boolean) {
        _painted = painted;
        _showCalories = painted || (Properties.getValue("ShowCalories") as Boolean);
        _temp = WatchUi.loadResource(Rez.Drawables.Thermometer) as BitmapType;
        _battery = WatchUi.loadResource(Rez.Drawables.Battery) as BitmapType;
        if (!painted) {
            _boot = WatchUi.loadResource(Rez.Drawables.Boot) as BitmapType;
        }
        if (_showCalories) {
            _flame = WatchUi.loadResource(Rez.Drawables.Calories) as BitmapType;
        }
        _font = WatchUi.loadResource(Rez.Fonts.Metrics) as FontType;
    }

    private function sample() as Void {
        var info = ActivityMonitor.getInfo();
        var weather = Weather.getCurrentConditions();
        var imperial = System.getDeviceSettings().temperatureUnits == System.UNIT_STATUTE;
        var battery = System.getSystemStats().battery;
        _values = [
            metricTemperature(weather == null ? null : weather.temperature, imperial),
            metricCount(info.calories),
            Math.round(battery).toNumber().toString() + "%",
            _painted ? "" : metricCount(info.steps)
        ];
    }

    function draw(dc as Dc, minute as Number) as Void {
        if (_lastMinute != minute) {
            sample();
            _lastMinute = minute;
        }
        // Coordinates use the artwork's 130-pixel design grid.
        dc.setColor(dc.getWidth() == 260 ? 0xaaffaa : 0xacf791, Graphics.COLOR_TRANSPARENT);
        if (_painted) {
            drawValue(dc, 23, 105, _temp, 7, _values[0]);
            drawValue(dc, 82, 105, _battery, 11, _values[2]);
            drawValue(dc, null, 114, _flame as BitmapType, 9, _values[1]);
        } else if (_showCalories) {
            drawValue(dc, 16, 98, _temp, 7, _values[0]);
            drawValue(dc, 25, 107, _flame as BitmapType, 9, _values[1]);
            drawValue(dc, 82, 98, _battery, 11, _values[2]);
            drawValue(dc, dc.getWidth() == 260 ? 72 : 73, 107, _boot as BitmapType, 10, _values[3]);
        } else {
            drawValue(dc, 19, 101, _temp, 7, _values[0]);
            drawValue(dc, dc.getWidth() == 260 ? 81 : 84, 101, _battery, 11, _values[2]);
            drawValue(dc, null, 111, _boot as BitmapType, 10, _values[3]);
        }
    }

    // A null x centers the icon and value as a group, even for a single digit.
    private function drawValue(dc as Dc, x as Number?, y as Number, icon as BitmapType,
                               advance as Number, value as String) as Void {
        var size = dc.getWidth();
        var offset = advance * size / 130;
        var left = x == null ? (size - offset - dc.getTextWidthInPixels(value, _font)) / 2
                             : x * size / 130;
        var top = size * y / 130;
        dc.drawBitmap(left, top + dc.getFontHeight(_font) / 2 - icon.getHeight() / 2, icon);
        dc.drawText(left + offset, top, _font, value, Graphics.TEXT_JUSTIFY_LEFT);
    }
}
