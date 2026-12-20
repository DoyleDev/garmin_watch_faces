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

class TrisolarisView extends WatchUi.WatchFace {
    private var _dim as Boolean = false;
    private var _clock as BitmapType?;
    private var _chart as BitmapType?;
    private var _seconds as BitmapType?;
    private var _timer as BitmapType?;
    private var _bodies as Array<BitmapType> = [];
    private var _markers as Array<BitmapType> = [];
    private var _labels as Array<BitmapType> = [];
    private var _font as VectorFont?;
    private var _small as VectorFont?;
    private var _readings as Array<String> = ["","","",""];
    private var _levels as Array<Number> = [0,0,0,0];
    private var _minute as Number = -1;
    private var _date as String = "";
    private var _battery as String = "";

    function initialize() { WatchFace.initialize(); }

    private function bitmap(id as ResourceId) as BitmapType {
        return WatchUi.loadResource(id) as BitmapType;
    }

    private function loadArt() as Void {
        _clock = bitmap(_dim ? Rez.Drawables.Dim : Rez.Drawables.Time);
        if (_dim) { return; }
        _chart = bitmap(Rez.Drawables.Chart);
        _seconds = bitmap(Rez.Drawables.Small);
        _timer = bitmap(Rez.Drawables.Timer);
        _bodies = [bitmap(Rez.Drawables.Alpha),bitmap(Rez.Drawables.Beta),
                   bitmap(Rez.Drawables.Gamma),bitmap(Rez.Drawables.Planet)];
        _markers = [bitmap(Rez.Drawables.Marker0),bitmap(Rez.Drawables.Marker1),
                    bitmap(Rez.Drawables.Marker2),bitmap(Rez.Drawables.Marker3)];
        _labels = [bitmap(Rez.Drawables.Stable),bitmap(Rez.Drawables.Chaotic)];
        _font = Graphics.getVectorFont({:face=>"RobotoCondensedBold", :size=>21});
        _small = Graphics.getVectorFont({:face=>"RobotoCondensedBold", :size=>19});
    }

    private function metric(kind as Complications.Type) as Numeric? {
        try {
            var v = Complications.getComplication(new Complications.Id(kind)).value;
            if (v instanceof Number || v instanceof Float) { return v; }
        } catch (ex instanceof Complications.ComplicationNotFoundException) {
            return null;
        }
        return null;
    }

    private function sample(minute as Number, second as Number) as Void {
        var fresh = _minute != minute;
        if (fresh || second % 5 == 0) {
            var hr = metric(Complications.COMPLICATION_TYPE_HEART_RATE);
            _readings[0] = "HR " + (hr == null || hr <= 0 ? "--" : hr.toNumber().toString());
            _levels[0] = fraction(hr,0,200);
        }
        if (!fresh) { return; }
        var day = Gregorian.info(Time.now(),Time.FORMAT_SHORT);
        var week = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
        _date = week[(day.day_of_week as Number)-1] + " " + day.day;
        var stats = System.getSystemStats();
        var days = stats.batteryInDays;
        _battery = "BATT " + Math.round(stats.battery).toNumber() + "%";
        if (days != null && days >= 0.5f) {
            _battery += "  •  " + Math.round(days).toNumber() + "d";
        }
        var info = ActivityMonitor.getInfo();
        var goal = info.stepGoal;
        _readings[1] = "STEPS " + valueText(info.steps);
        _levels[1] = fraction(info.steps,0,goal == null || goal <= 0 ? 10000 : goal);
        var settings = System.getDeviceSettings();
        var weather = Weather.getCurrentConditions();
        var temp = weather == null ? null : weather.temperature;
        _readings[2] = "TEMP " + temperature(temp,settings.temperatureUnits == System.UNIT_STATUTE);
        _levels[2] = fraction(temp,20,60);
        var feet = settings.elevationUnits == System.UNIT_STATUTE;
        var alt = metric(Complications.COMPLICATION_TYPE_ALTITUDE);
        _readings[3] = "ALT " + altitudeText(alt,feet) + (alt == null ? "" : (feet ? "FT" : "M"));
        _levels[3] = fraction(alt,0,4000);
        _minute = minute;
    }

    // Draw directly from the supersampled digit strips. The colon has a narrow advance.
    private function digits(dc as Dc, art as BitmapType, x as Number, y as Number, str as String) as Void {
        var w = art.getWidth()/11;
        var h = art.getHeight();
        var colon = w*48/100;
        var count = str.length() == 8 ? 2 : (str.length() == 2 ? 0 : 1);
        x -= ((str.length()-count)*w + count*colon)/2;
        for (var i=0; i<str.length(); i++) {
            var k = "0123456789:".find(str.substring(i,i+1) as String);
            if (k != null) {
                var advance = k == 10 ? colon : w;
                // Garmin positions the entire source strip before clipping the cell.
                dc.drawBitmap2(x-(w-advance)/2-k*w,y,art,
                    {:bitmapX=>k*w,:bitmapY=>0,:bitmapWidth=>w,:bitmapHeight=>h});
                x += advance;
            }
        }
    }

    private function instruments(dc as Dc) as Void {
        var angles = [163,202,17,338];
        var font = _font as VectorFont;
        var small = _small as VectorFont;
        dc.setPenWidth(7);
        for (var i=0; i<4; i++) {
            var a = angles[i];
            var span = i%2 == 0 ? 26 : 36;
            if (_levels[i]>0) {
                dc.setColor(0xffb552, Graphics.COLOR_TRANSPARENT);
                dc.drawArc(227,227,188,Graphics.ARC_CLOCKWISE,a+span/2,
                    a+span/2-span*_levels[i]/100.0f);
            }
            var x = 215+Math.round(188*Math.cos(a*DEG)).toNumber();
            var y = 215-Math.round(188*Math.sin(a*DEG)).toNumber();
            dc.drawBitmap(x,y,_markers[i]);
            dc.setColor(0xf5f6fe,Graphics.COLOR_TRANSPARENT);
            var direction = i%2 == 0 ? Graphics.RADIAL_TEXT_DIRECTION_CLOCKWISE :
                Graphics.RADIAL_TEXT_DIRECTION_COUNTER_CLOCKWISE;
            dc.drawRadialText(227,227,_readings[i].length()>10 ? small : font,
                _readings[i],Graphics.TEXT_JUSTIFY_CENTER,a,i%2 == 0 ? 202 : 217,direction);
        }
        dc.setPenWidth(1);
    }

    private function era(dc as Dc, time as Number) as Void {
        var left = remaining(time);
        var chaos = chaotic(time);
        dc.drawBitmap(142,30,_labels[chaos ? 1 : 0]);
        digits(dc,_timer as BitmapType,227,338,duration(left));
        for (var i=0; i<18; i++) {
            var a = (i-8.5f)*2.85f*DEG;
            var s = Math.sin(a);
            var c = Math.cos(a);
            dc.setColor(i*600 < left ? (chaos ? 0xffb552 : 0x89dcff) : 0x473529,Graphics.COLOR_TRANSPARENT);
            dc.fillPolygon([[227+205*s-3*c,227-205*c-3*s],
                            [227+216*s-c,227-216*c-s],
                            [227+216*s+6*c,227-216*c+6*s],
                            [227+205*s+4*c,227-205*c+4*s]]);
        }
    }

    function onUpdate(dc as Dc) as Void {
        if (_clock == null) { loadArt(); }
        var now = System.getClockTime();
        var h = clockHour(now.hour,System.getDeviceSettings().is24Hour);
        var str = h.toString()+":"+now.min.format("%02d");
        if (_dim) {
            dc.setColor(Graphics.COLOR_BLACK,Graphics.COLOR_BLACK);
            dc.clear();
            digits(dc,_clock as BitmapType,227,now.min%2 == 0 ? 169 : 238,str);
            return;
        }
        var minute = now.hour*60+now.min;
        var time = minute*60+now.sec;
        sample(minute,now.sec);
        dc.drawBitmap(0,0,_chart as BitmapType);
        dc.setAntiAlias(true);
        instruments(dc);
        era(dc,time);
        dc.setAntiAlias(false);

        var sideX = h<10 ? 300 : 319;
        digits(dc,_clock as BitmapType,190,52,str);
        digits(dc,_seconds as BitmapType,sideX,54,now.sec.format("%02d"));
        dc.setColor(0xf5f6fe,Graphics.COLOR_TRANSPARENT);
        dc.drawText(sideX,98,_small as VectorFont,_date,Graphics.TEXT_JUSTIFY_CENTER|Graphics.TEXT_JUSTIFY_VCENTER);
        dc.setColor(0xc6cdd7,Graphics.COLOR_TRANSPARENT);
        dc.drawText(227,134,_font as VectorFont,_battery,Graphics.TEXT_JUSTIFY_CENTER|Graphics.TEXT_JUSTIFY_VCENTER);
        for (var i=3; i>=0; i--) {
            var p = position(i,time);
            var r = _bodies[i].getWidth()/2;
            dc.drawBitmap(p[0]-r,p[1]-r,_bodies[i]);
        }
        if (self has :reportMemory) { reportMemory(); }
    }

    (:debug)
    function reportMemory() as Void {
        var stats = System.getSystemStats();
        System.println("Trisolaris memory " + stats.usedMemory + "/" + stats.totalMemory);
    }

    private function releaseArt() as Void {
        _chart = null;
        _clock = null;
        _timer = null;
        _seconds = null;
        _bodies = [];
        _labels = [];
        _markers = [];
        _font = null;
        _small = null;
        _minute = -1;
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
