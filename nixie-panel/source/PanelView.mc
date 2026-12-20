import Toybox.ActivityMonitor;
import Toybox.Complications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.Time;
import Toybox.Time.Gregorian;
import Toybox.WatchUi;
import Toybox.Weather;

class PanelView extends WatchUi.WatchFace {
    private var _dial as BitmapType?;
    private var _sky as BitmapType?;
    private var _day as BitmapType?;
    private var _unit as BitmapType?;
    private var _digits as Array<BitmapType> = [];
    private var _white as Array<BitmapType> = [];
    private var _slim as Array<BitmapType> = [];
    private var _gold as Array<BitmapType> = [];
    private var _dim as Boolean = false;
    private var _lastMinute as Number = -1;
    private var _pulse as Number?;
    private var _charge as Number = 0;
    private var _temp as String = "--";
    private var _burned as String = "--";
    private var _height as String = "--";
    private var _body as String = "--";
    private var _floors as String = "--";
    private var _steps as String = "--";
    private var _date as Number = 1;

    function initialize() { WatchFace.initialize(); }

    private function bitmap(id as ResourceId) as BitmapType {
        return WatchUi.loadResource(id) as BitmapType;
    }

    private function loadArt() as Void {
        var digits = _dim ?
            [Rez.Drawables.Dim0, Rez.Drawables.Dim1, Rez.Drawables.Dim2,
             Rez.Drawables.Dim3, Rez.Drawables.Dim4, Rez.Drawables.Dim5,
             Rez.Drawables.Dim6, Rez.Drawables.Dim7, Rez.Drawables.Dim8,
             Rez.Drawables.Dim9] :
            [Rez.Drawables.Tube0, Rez.Drawables.Tube1, Rez.Drawables.Tube2,
             Rez.Drawables.Tube3, Rez.Drawables.Tube4, Rez.Drawables.Tube5,
             Rez.Drawables.Tube6, Rez.Drawables.Tube7, Rez.Drawables.Tube8,
             Rez.Drawables.Tube9];
        for (var i = 0; i < digits.size(); i++) {
            _digits.add(bitmap(digits[i]));
        }
        if (_dim) { return; }
        _dial = bitmap(Rez.Drawables.Panel);
        var white = [Rez.Drawables.White0, Rez.Drawables.White1, Rez.Drawables.White2,
            Rez.Drawables.White3, Rez.Drawables.White4, Rez.Drawables.White5,
            Rez.Drawables.White6, Rez.Drawables.White7, Rez.Drawables.White8,
            Rez.Drawables.White9, Rez.Drawables.White10, Rez.Drawables.White11,
            Rez.Drawables.White12, Rez.Drawables.White13, Rez.Drawables.White14];
        var slim = [Rez.Drawables.Slim0, Rez.Drawables.Slim1, Rez.Drawables.Slim2,
            Rez.Drawables.Slim3, Rez.Drawables.Slim4, Rez.Drawables.Slim5,
            Rez.Drawables.Slim6, Rez.Drawables.Slim7, Rez.Drawables.Slim8,
            Rez.Drawables.Slim9, Rez.Drawables.Slim10];
        for (var n = 0; n < slim.size(); n++) { _slim.add(bitmap(slim[n])); }
        var gold = [Rez.Drawables.Gold0, Rez.Drawables.Gold1, Rez.Drawables.Gold2,
            Rez.Drawables.Gold3, Rez.Drawables.Gold4, Rez.Drawables.Gold5,
            Rez.Drawables.Gold6, Rez.Drawables.Gold7, Rez.Drawables.Gold8, Rez.Drawables.Gold9];
        for (var j = 0; j < white.size(); j++) { _white.add(bitmap(white[j])); }
        for (var k = 0; k < gold.size(); k++) { _gold.add(bitmap(gold[k])); }
    }

    // Only sample Garmin's existing values. Missing complications show two dashes.
    private function metric(kind as Complications.Type) as Numeric? {
        try {
            var v = Complications.getComplication(new Complications.Id(kind)).value;
            if (v instanceof Number || v instanceof Float) { return v; }
        } catch (ex instanceof Complications.ComplicationNotFoundException) {
            return null;
        }
        return null;
    }

    private function sample(hour as Number, minute as Number) as Void {
        var settings = System.getDeviceSettings();
        var info = ActivityMonitor.getInfo();
        var weather = Weather.getCurrentConditions();
        var sky = [Rez.Drawables.Sky0, Rez.Drawables.Sky1, Rez.Drawables.Sky2,
            Rez.Drawables.Sky3, Rez.Drawables.Sky4, Rez.Drawables.Sky5, Rez.Drawables.Sky6,
            Rez.Drawables.Sky7, Rez.Drawables.Sky8, Rez.Drawables.Sky9];
        var days = [Rez.Drawables.Day0, Rez.Drawables.Day1, Rez.Drawables.Day2,
            Rez.Drawables.Day3, Rez.Drawables.Day4, Rez.Drawables.Day5, Rez.Drawables.Day6];
        var today = Gregorian.info(Time.now(), Time.FORMAT_SHORT);
        _day = bitmap(days[(today.day_of_week as Number) - 1]);
        _date = today.day as Number;
        _sky = bitmap(sky[skyIndex(weather == null ? null : weather.condition, hour)]);
        _temp = temperature(weather == null ? null : weather.temperature,
                            settings.temperatureUnits == System.UNIT_STATUTE);
        _burned = valueText(info.calories);
        _steps = valueText(info.steps);
        _floors = valueText(info.floorsClimbed);
        _charge = Math.round(System.getSystemStats().battery).toNumber();
        var body = metric(Complications.COMPLICATION_TYPE_BODY_BATTERY);
        _body = valueText(body == null ? null : body.toNumber());
        var feet = settings.elevationUnits == System.UNIT_STATUTE;
        _unit = bitmap(feet ? Rez.Drawables.FT : Rez.Drawables.M);
        _height = altitudeText(metric(Complications.COMPLICATION_TYPE_ALTITUDE), feet);
        _lastMinute = minute;
    }

    private function reading(dc as Dc, x as Number, y as Number, value as String) as Void {
        var alphabet = "0123456789-°FC%";
        // The two upper pockets narrow toward the edge of the round screen.
        var slim = y == 60 && value.length() >= 5;
        var width = value.length() * (slim ? 12 : 14) - (value.find("°") != null ? 5 : 0);
        x -= width / 2;
        for (var i = 0; i < value.length(); i++) {
            var index = alphabet.find(value.substring(i, i+1) as String);
            if (index != null) {
                var glyph = slim ? _slim[index] : _white[index];
                dc.drawBitmap(x, y, glyph);
                x += glyph.getWidth();
            }
        }
    }

    private function goldPair(dc as Dc, x as Number, y as Number, n as Number) as Void {
        dc.drawBitmap(x-14, y, _gold[n / 10]);
        dc.drawBitmap(x, y, _gold[n % 10]);
    }

    private function segment(dc as Dc, x as Number, y as Number, inner as Number,
                             outer as Number, angle as Number) as Void {
        var rad = angle * Math.PI / 180;
        var dx = Math.sin(rad);
        var dy = -Math.cos(rad);
        dc.drawLine(x+dx*inner, y+dy*inner, x+dx*outer, y+dy*outer);
    }

    private function gauge(dc as Dc, x as Number, amount as Number, scale as Number) as Void {
        var count = (amount*45 + scale/2) / scale;
        dc.setColor(0xa46526, Graphics.COLOR_TRANSPARENT);
        for (var i = 0; i < count && i < 45; i++) {
            segment(dc, x, 350, 33, 40, i*6-132);
        }
    }

    private function indicators(dc as Dc, sec as Number) as Void {
        dc.setAntiAlias(true);
        dc.setPenWidth(3);
        var pulse = _pulse;
        if (pulse != null) { gauge(dc, 114, pulse, 200); }
        gauge(dc, 340, _charge, 100);
        var colors = [0x49250f,0x653211,0x914a18,0xad6822,0xbe843b,
                      0xad6822,0x914a18,0x653211,0x49250f];
        for (var j=0; j<9; j++) {
            dc.setColor(colors[j], Graphics.COLOR_TRANSPARENT);
            for (var k=0; k<3; k++) {
                segment(dc, 227, 398, 26, 42, sec*6 + k*120 + j*4 - 16);
            }
        }
        dc.setPenWidth(1);
        dc.setAntiAlias(false);
    }
    private function ambient(dc as Dc, h as Number, m as Number) as Void {
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();
        // Separate 54px bands alternate every minute to protect the OLED panel.
        var y = m % 2 == 0 ? 165 : 235;
        dc.drawBitmap(147, y, _digits[h/10]);
        dc.drawBitmap(183, y, _digits[h%10]);
        dc.drawBitmap(239, y, _digits[m/10]);
        dc.drawBitmap(275, y, _digits[m%10]);
        dc.setColor(0xae6130, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(227, y+18, 2);
        dc.fillCircle(227, y+36, 2);
    }

    function onUpdate(dc as Dc) as Void {
        if (_digits.size() == 0) { loadArt(); }
        var now = System.getClockTime();
        var settings = System.getDeviceSettings();
        var h = clockHour(now.hour, settings.is24Hour);
        var m = now.min;
        if (_dim) {
            ambient(dc, h, m);
            return;
        }
        var fresh = m != _lastMinute;
        if (fresh) { sample(now.hour, m); }
        if (fresh || now.sec % 5 == 0) {
            var hr = metric(Complications.COMPLICATION_TYPE_HEART_RATE);
            _pulse = hr == null || hr <= 0 ? null : hr.toNumber();
        }
        dc.drawBitmap(0, 0, _dial as BitmapType);
        dc.drawBitmap(21, 145, _digits[h/10]);
        dc.drawBitmap(118, 145, _digits[h%10]);
        dc.drawBitmap(244, 145, _digits[m/10]);
        dc.drawBitmap(341, 145, _digits[m%10]);
        dc.drawBitmap(205, 3, _sky as BitmapType);
        dc.drawBitmap(335, 39, _unit as BitmapType);
        dc.drawBitmap(181, 98, _day as BitmapType);
        goldPair(dc, 257, 100, _date);
        reading(dc, 112, 60, _burned);
        reading(dc, 227, 58, _temp);
        reading(dc, 342, 60, _height);
        reading(dc, 88, 108, _body);
        reading(dc, 366, 108, _floors);
        reading(dc, 227, 320, _steps);
        reading(dc, 114, 340, valueText(_pulse));
        reading(dc, 340, 340, _charge.toString());
        indicators(dc, now.sec);
        goldPair(dc, 227, 388, now.sec);
        if (self has :reportMemory) { reportMemory(); }
    }

    (:debug)
    function reportMemory() as Void {
        var stats = System.getSystemStats();
        System.println("Panel memory " + stats.usedMemory + "/" + stats.totalMemory);
    }

    private function releaseArt() as Void {
        _dial = null;
        _sky = null;
        _day = null;
        _unit = null;
        _digits = [];
        _white = [];
        _slim = [];
        _gold = [];
        _lastMinute = -1;
    }

    function onHide() as Void { releaseArt(); }
    function onEnterSleep() as Void {
        releaseArt();
        _dim = true;
        WatchUi.requestUpdate();
    }
    function onExitSleep() as Void {
        releaseArt();
        _dim = false;
        WatchUi.requestUpdate();
    }
}
