import Toybox.Application.Properties;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.System;
import Toybox.WatchUi;

function isDaylight(hour as Number, start as Number, end as Number) as Boolean {
    if (start > end) {
        return hour >= start || hour < end;
    }
    return hour >= start && hour < end;
}

function displayHour(hour as Number, military as Boolean) as Number {
    if (military) { return hour; }
    return (hour + 11) % 12 + 1;
}

class CampixelsView extends WatchUi.WatchFace {
    private var _painted as Boolean;
    private var _showMetrics as Boolean = true;
    private var _metrics as CampMetrics?;
    private var _sleeping as Boolean = false;
    private var _dayStart as Number = 6;
    private var _nightStart as Number = 18;
    private var _animate as Boolean = true;
    private var _background as BitmapType?;
    private var _day as Boolean = false;
    private var _dim as Boolean = false;
    private var _digits as Array<BitmapType> = [];
    private var _fire as Array<BitmapType> = [];

    function initialize() {
        WatchFace.initialize();
        _painted = Rez.Strings has :PaintedName;
        readSettings();
    }

    function readSettings() as Void {
        _showMetrics = Properties.getValue("ShowMetrics") as Boolean;
        _background = null;
        _metrics = null;
        _dayStart = Properties.getValue("DayStart") as Number;
        _nightStart = Properties.getValue("NightStart") as Number;
        _animate = Properties.getValue("Animate") as Boolean;
        _fire = [];
    }

    private function bitmap(id as ResourceId) as BitmapType {
        return WatchUi.loadResource(id) as BitmapType;
    }

    private function loadClock(dim as Boolean) as Void {
        _dim = dim;
        _digits = [];
        var ids = dim ?
            [Rez.Drawables.Dim0, Rez.Drawables.Dim1, Rez.Drawables.Dim2,
             Rez.Drawables.Dim3, Rez.Drawables.Dim4, Rez.Drawables.Dim5,
             Rez.Drawables.Dim6, Rez.Drawables.Dim7, Rez.Drawables.Dim8,
             Rez.Drawables.Dim9, Rez.Drawables.Dim10] :
            [Rez.Drawables.Digit0, Rez.Drawables.Digit1, Rez.Drawables.Digit2,
             Rez.Drawables.Digit3, Rez.Drawables.Digit4, Rez.Drawables.Digit5,
             Rez.Drawables.Digit6, Rez.Drawables.Digit7, Rez.Drawables.Digit8,
             Rez.Drawables.Digit9, Rez.Drawables.Digit10];
        for (var i = 0; i < ids.size(); i++) {
            _digits.add(bitmap(ids[i]));
        }
    }

    private function drawScene(dc as Dc, hour as Number, second as Number) as Void {
        var day = isDaylight(hour, _dayStart, _nightStart);
        if (_background == null || _day != day) {
            _day = day;
            _background = _showMetrics ?
                bitmap(day ? Rez.Drawables.DayCamp : Rez.Drawables.NightCamp) :
                bitmap(day ? Rez.Drawables.Day : Rez.Drawables.Night);
        }
        dc.drawBitmap(0, 0, _background as BitmapType);
        // Use the system's awake tick. No timers or partial updates in sleep.
        if (_fire.size() == 0) {
            _fire.add(bitmap(Rez.Drawables.Fire0));
            if (_animate && !_sleeping) {
                _fire.add(bitmap(Rez.Drawables.Fire1));
                _fire.add(bitmap(Rez.Drawables.Fire2));
                _fire.add(bitmap(Rez.Drawables.Fire3));
            }
        }
        var size = dc.getWidth();
        var frame = _fire[second % _fire.size()];
        if (_painted) {
            // Painted scenes keep the stone ring in place when metrics are hidden.
            dc.drawBitmap(day ? 268 : 269, 262, frame);
        } else {
            dc.drawBitmap(size * 68 / 130, size * (_showMetrics ? 64 : 76) / 130, frame);
        }
    }

    private function drawClock(dc as Dc, hour as Number, minute as Number) as Void {
        var military = System.getDeviceSettings().is24Hour;
        var h = displayHour(hour, military);
        var leading = military || h >= 10;
        var size = dc.getWidth();
        var gap = size * (_dim ? 3 : 2) / 130;
        var step = _digits[0].getWidth() + gap;
        var colon = _digits[10];
        var width = (leading ? 4 : 3) * step + colon.getWidth();
        var x = (size - width) / 2;
        var y = _painted ? 74 : size * 23 / 130;
        if (_dim) {
            // Two disjoint bands keep even unchanging hours off the same pixels.
            var shift = size * 10 / 130;
            y = size / 2 - colon.getHeight() / 2 + (minute % 2 == 0 ? -shift : shift);
        }
        if (leading) {
            dc.drawBitmap(x, y, _digits[h / 10]);
            x += step;
        }
        dc.drawBitmap(x, y, _digits[h % 10]);
        x += step;
        dc.drawBitmap(x, y, colon);
        x += colon.getWidth() + gap;
        dc.drawBitmap(x, y, _digits[minute / 10]);
        dc.drawBitmap(x + step, y, _digits[minute % 10]);
    }

    function onUpdate(dc as Dc) as Void {
        var now = System.getClockTime();
        // Only the 454px target is AMOLED. Solar keeps a still scene in sleep.
        var dim = _sleeping && dc.getWidth() == 454;
        if (dim != _dim || _digits.size() == 0) {
            loadClock(dim);
        }
        if (dim) {
            dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
            dc.clear();
        } else {
            drawScene(dc, now.hour, now.sec);
            if (_showMetrics) {
                if (_metrics == null) { _metrics = new CampMetrics(_painted); }
                (_metrics as CampMetrics).draw(dc, now.min);
            }
        }
        drawClock(dc, now.hour, now.min);
        if (self has :reportMemory) { reportMemory(); }
    }

    (:debug)
    function reportMemory() as Void {
        var memory = System.getSystemStats();
        System.println("Campixels frames=" + _fire.size() + " dim=" + _dim +
            " used=" + memory.usedMemory + " total=" + memory.totalMemory);
    }

    function onEnterSleep() as Void {
        _sleeping = true;
        _fire = [];
        WatchUi.requestUpdate();
    }

    function onExitSleep() as Void {
        _sleeping = false;
        _metrics = null;
        _fire = [];
        WatchUi.requestUpdate();
    }

    function onHide() as Void {
        _background = null;
        _metrics = null;
        _fire = [];
        _digits = [];
    }
}
