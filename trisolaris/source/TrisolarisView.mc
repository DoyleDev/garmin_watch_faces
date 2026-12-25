import Toybox.ActivityMonitor;
import Toybox.Complications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.System;
import Toybox.Time;
import Toybox.Time.Gregorian;
import Toybox.WatchUi;

class TrisolarisView extends WatchUi.WatchFace {
    private var _dim as Boolean = false;
    private var _clock as BitmapType?;
    private var _chart as BitmapType?;
    private var _timer as BitmapType?;
    private var _bodies as Array<BitmapType> = [];
    private var _labels as Array<BitmapType> = [];
    private var _font as VectorFont?;
    private var _small as VectorFont?;
    private var _readings as Array<String> = ["","","",""];
    private var _levels as Array<Number> = [0,0];
    private var _minute as Number = -1;
    private var _date as String = "";

    function initialize() { WatchFace.initialize(); }

    private function bitmap(id as ResourceId) as BitmapType {
        return WatchUi.loadResource(id) as BitmapType;
    }

    private function loadArt() as Void {
        _clock = bitmap(_dim ? Rez.Drawables.Dim : Rez.Drawables.Time);
        if (_dim) { return; }
        _chart = bitmap(Rez.Drawables.Chart);
        _timer = bitmap(Rez.Drawables.Timer);
        _bodies = [bitmap(Rez.Drawables.Alpha),bitmap(Rez.Drawables.Beta),
                   bitmap(Rez.Drawables.Gamma),bitmap(Rez.Drawables.Planet)];
        _labels = [bitmap(Rez.Drawables.Stable),bitmap(Rez.Drawables.Chaotic)];
        _font = Graphics.getVectorFont({:face=>"RobotoCondensedBold", :size=>20});
        _small = Graphics.getVectorFont({:face=>"RobotoCondensedBold", :size=>16});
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
            _readings[0] = "HR • " + (hr == null || hr <= 0 ? "--" : hr.toNumber().toString()) + " BPM";
            _levels[0] = fraction(hr,0,200);
        }
        if (!fresh) { return; }
        var day = Gregorian.info(Time.now(),Time.FORMAT_SHORT);
        var week = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
        var months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
        _date = week[(day.day_of_week as Number)-1] + " " + months[(day.month as Number)-1] + " " + day.day;
        var info = ActivityMonitor.getInfo();
        var goal = info.stepGoal;
        _readings[1] = "STEPS • " + stepText(info.steps);
        _levels[1] = fraction(info.steps,0,goal == null || goal <= 0 ? 10000 : goal);
        var settings = System.getDeviceSettings();
        _readings[2] = "BARO " + pressureText(metric(Complications.COMPLICATION_TYPE_SEA_LEVEL_PRESSURE));
        var feet = settings.elevationUnits == System.UNIT_STATUTE;
        var alt = metric(Complications.COMPLICATION_TYPE_ALTITUDE);
        _readings[3] = "ALT " + altitudeText(alt,feet) + (alt == null ? "" : (feet ? "ft" : "m"));
        _minute = minute;
    }

    // Draw directly from the supersampled digit strips. The colon has a narrow advance.
    private function digits(dc as Dc, art as BitmapType, x as Number, y as Number, str as String) as Void {
        var w = art.getWidth()/11;
        var h = art.getHeight();
        var colon = w*48/100;
        var count = str.length() > 5 ? 2 : 1;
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
        dc.setColor(0x89a2b1,Graphics.COLOR_TRANSPARENT);
        dc.setPenWidth(6);
        if (_levels[1] > 0) {
            dc.drawArc(227,227,199,Graphics.ARC_CLOCKWISE,207,207-54*_levels[1]/100.0f);
        }
        if (_levels[0] > 0) {
            dc.drawArc(227,227,199,Graphics.ARC_COUNTER_CLOCKWISE,333,333+54*_levels[0]/100.0f);
        }
        dc.setPenWidth(1);
        var angles = [0,180,234,306];
        dc.setColor(0xe4e8ef,Graphics.COLOR_TRANSPARENT);
        for (var i=0; i<4; i++) {
            var direction = i<2 ? Graphics.RADIAL_TEXT_DIRECTION_CLOCKWISE :
                Graphics.RADIAL_TEXT_DIRECTION_COUNTER_CLOCKWISE;
            var font = _font as VectorFont;
            if (dc.getTextWidthInPixels(_readings[i],font) > (i<2 ? 145 : 108)) {
                font = _small as VectorFont;
            }
            dc.drawRadialText(227,227,font,_readings[i],Graphics.TEXT_JUSTIFY_CENTER,
                angles[i],i<2 ? 207 : 222,direction);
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
        dc.drawBitmap(70,0,_labels[chaotic(time) ? 1 : 0]);
        dc.setColor(0xe4e8ef,Graphics.COLOR_TRANSPARENT);
        dc.drawText(227,286,_font as VectorFont,_date,Graphics.TEXT_JUSTIFY_CENTER|Graphics.TEXT_JUSTIFY_VCENTER);
        dc.setAntiAlias(false);
        digits(dc,_clock as BitmapType,227,299,str+":"+now.sec.format("%02d"));
        digits(dc,_timer as BitmapType,284,346,duration(remaining(time)));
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
        _bodies = [];
        _labels = [];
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
