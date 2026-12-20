import Toybox.ActivityMonitor;
import Toybox.Complications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.WatchUi;
import Toybox.Weather;

class RideView extends WatchUi.WatchFace {
    private var _dim as Boolean = false;
    private var _scene as BitmapType?;
    private var _rider as BitmapType?;
    private var _sky as Number = -1;
    private var _pose as Number = -1;
    private var _sampled as Number = -1;
    private var _values as Array<String> = [];
    private var _clock as Array<BitmapType> = [];
    private var _small as Array<BitmapType> = [];
    private var _icons as Array<BitmapType> = [];
    private var _charge as Number = 0;

    function initialize() { WatchFace.initialize(); }

    private function bitmap(id as ResourceId) as BitmapType {
        return WatchUi.loadResource(id) as BitmapType;
    }

    private function loadArt() as Void {
        var ids = _dim ?
            [Rez.Drawables.Dim0, Rez.Drawables.Dim1, Rez.Drawables.Dim2,
             Rez.Drawables.Dim3, Rez.Drawables.Dim4, Rez.Drawables.Dim5,
             Rez.Drawables.Dim6, Rez.Drawables.Dim7, Rez.Drawables.Dim8,
             Rez.Drawables.Dim9, Rez.Drawables.Dim10] :
            [Rez.Drawables.Time0, Rez.Drawables.Time1, Rez.Drawables.Time2,
             Rez.Drawables.Time3, Rez.Drawables.Time4, Rez.Drawables.Time5,
             Rez.Drawables.Time6, Rez.Drawables.Time7, Rez.Drawables.Time8,
             Rez.Drawables.Time9, Rez.Drawables.Time10];
        for (var i=0; i<ids.size(); i++) { _clock.add(bitmap(ids[i])); }
        if (_dim) { return; }
        var glyphs = [Rez.Drawables.Text0, Rez.Drawables.Text1, Rez.Drawables.Text2,
            Rez.Drawables.Text3, Rez.Drawables.Text4, Rez.Drawables.Text5,
            Rez.Drawables.Text6, Rez.Drawables.Text7, Rez.Drawables.Text8,
            Rez.Drawables.Text9, Rez.Drawables.Text10, Rez.Drawables.Text11,
            Rez.Drawables.Text12, Rez.Drawables.Text13];
        for (var j=0; j<glyphs.size(); j++) { _small.add(bitmap(glyphs[j])); }
        _icons = [bitmap(Rez.Drawables.Temp), bitmap(Rez.Drawables.Cal),
                  bitmap(Rez.Drawables.Battery)];
    }

    private function solar(kind as Complications.Type) as Number? {
        try {
            var value = Complications.getComplication(new Complications.Id(kind)).value;
            if (value instanceof Number) { return value; }
        } catch (e instanceof Complications.ComplicationNotFoundException) {
            return null;
        }
        return null;
    }

    private function sample(minute as Number) as Void {
        var rise = solar(Complications.COMPLICATION_TYPE_SUNRISE);
        var setting = solar(Complications.COMPLICATION_TYPE_SUNSET);
        var phase = skyAt(minute * 60, rise, setting);
        if (_sky != phase) {
            var ids = [Rez.Drawables.Dawn, Rez.Drawables.Day, Rez.Drawables.Dusk,
                       Rez.Drawables.Night];
            _scene = bitmap(ids[phase]);
            _sky = phase;
            _pose = -1;
        }
        var weather = Weather.getCurrentConditions();
        var imperial = System.getDeviceSettings().temperatureUnits == System.UNIT_STATUTE;
        _charge = Math.round(System.getSystemStats().battery).toNumber();
        _values = [temperature(weather == null ? null : weather.temperature, imperial),
                   energy(ActivityMonitor.getInfo().calories), _charge.toString() + "%"];
        _sampled = minute;
        if (self has :debugSky) { debugSky(rise, setting); }
    }

    (:debug)
    function debugSky(rise as Number?, setting as Number?) as Void {
        System.println("Sunrise " + rise + " sunset " + setting + " phase " + _sky);
    }

    private function drawTime(dc as Dc, hour as Number, minute as Number) as Void {
        var h = hour12(hour);
        var colon = _clock[10];
        var advance = _clock[0].getWidth();
        var width = (h < 10 ? 3 : 4) * advance + colon.getWidth();
        var x = (454 - width) / 2;
        var y = _dim ? (minute % 2 == 0 ? 169 : 235) : 40;
        if (h >= 10) {
            dc.drawBitmap(x, y, _clock[1]);
            x += advance;
        }
        dc.drawBitmap(x, y, _clock[h%10]);
        x += advance;
        dc.drawBitmap(x, y, colon);
        x += colon.getWidth();
        dc.drawBitmap(x, y, _clock[minute/10]);
        dc.drawBitmap(x + advance, y, _clock[minute%10]);
    }

    private function metrics(dc as Dc) as Void {
        var alphabet = "0123456789-°%K";
        var x = (454 - 2*20 - 3*5 - 14 - 21 - 29 -
                 12*(_values[0].length()+_values[1].length()+_values[2].length())) / 2;
        for (var i=0; i<3; i++) {
            var icon = _icons[i];
            dc.drawBitmap(x, 389 - icon.getHeight()/2, icon);
            if (i == 2) {
                dc.setColor(0xfff3d5, Graphics.COLOR_TRANSPARENT);
                for (var b=0; b<3; b++) {
                    if (_charge > b*33) { dc.fillRectangle(x + 5 + b*6, 385, 5, 8); }
                }
            }
            x += icon.getWidth() + 5;
            var value = _values[i];
            for (var k=0; k<value.length(); k++) {
                var glyph = alphabet.find(value.substring(k,k+1) as String);
                if (glyph != null) { dc.drawBitmap(x,380,_small[glyph]); }
                x += 12;
            }
            x += 20;
        }
    }

    function onUpdate(dc as Dc) as Void {
        if (_clock.size() == 0) { loadArt(); }
        var now = System.getClockTime();
        if (_dim) {
            dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
            dc.clear();
        } else {
            var minute = now.hour * 60 + now.min;
            if (_sampled != minute) { sample(minute); }
            var index = trailIndex(minute);
            var point = TRAIL[index];
            var pose = point % 100;
            if (_pose != pose) {
                _rider = bitmap(bikeResource(pose, _sky == NIGHT));
                _pose = pose;
            }
            dc.drawBitmap(0, 0, _scene as BitmapType);
            dc.drawBitmap(64 + index - 45, point / 100 - 75, _rider as BitmapType);
            metrics(dc);
        }
        drawTime(dc, now.hour, now.min);
        if (self has :debugMemory) { debugMemory(); }
    }

    (:debug)
    function debugMemory() as Void {
        var stats = System.getSystemStats();
        System.println("Summit Ride memory " + stats.usedMemory + "/" + stats.totalMemory);
    }

    private function releaseArt() as Void {
        _scene = null;
        _rider = null;
        _sky = -1;
        _pose = -1;
        _sampled = -1;
        _clock = [];
        _icons = [];
        _small = [];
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
