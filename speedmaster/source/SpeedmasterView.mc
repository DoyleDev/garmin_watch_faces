import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.Time;
import Toybox.WatchUi;

const WHITE = 0xfafafa;
const INLAY = 0xd5e0c0;
const SHADOW = 0x101013;
const STEEL = 0xc3c3c5;
const RAD = 0.01745329252f;

function hourAngle(h as Number, m as Number) as Float {
    return (h % 12) * 30.0f + m * 0.5f;
}

function minuteAngle(m as Number, s as Number) as Float {
    return m * 6.0f + s * 0.1f;
}

class SpeedmasterView extends WatchUi.WatchFace {
    private var _dim as Boolean = false;
    private var _dial as BitmapType?;
    private var _chrono as Stopwatch;

    function initialize(chrono as Stopwatch) {
        WatchFace.initialize();
        _chrono = chrono;
    }

    private function dot(dc as Dc, x as Numeric, y as Numeric, r as Numeric, color as Number) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x,y,r);
    }

    private function pivot(dc as Dc, x as Number, y as Number, r as Float) as Void {
        dot(dc,x+1,y+2,r+1,SHADOW);
        dot(dc,x,y,r,STEEL);
        dot(dc,x,y-0.5f,r-1,WHITE);
        dot(dc,x,y,2.9f,STEEL);
        dot(dc,x,y,1.65f,0x55555a);
        dot(dc,x-0.5f,y-0.6f,0.7f,WHITE);
    }

    private function shape(dc as Dc, points as Array<Float>, x as Number, y as Number,
                           angle as Numeric, color as Number) as Void {
        var c = Math.cos(angle * RAD);
        var s = Math.sin(angle * RAD);
        var polygon = [] as Array<Point2D>;
        for (var i=0; i<points.size(); i+=2) {
            var u = points[i];
            var v = points[i+1];
            polygon.add([x + u*c - v*s, y + u*s + v*c]);
        }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.fillPolygon(polygon);
    }

    private function hand(dc as Dc, x as Number, y as Number, angle as Numeric,
                          body as Array<Float>, lume as Array<Float>?) as Void {
        shape(dc,body,x+1,y+2,angle,SHADOW);
        shape(dc,body,x,y,angle,WHITE);
        if (lume != null) { shape(dc,lume,x,y,angle,INLAY); }
    }

    private function counter(dc as Dc, x as Number, y as Number, angle as Numeric) as Void {
        hand(dc,x,y,angle,COUNTER,null);
        pivot(dc,x,y,9.2f);
    }

    private function ambient(dc as Dc, hour as Number, minute as Number) as Void {
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();
        // Alternate the marker radius and the illuminated flank of each hand.
        var even = minute % 2 == 0;
        var r = even ? 205 : 215;
        var shift = even ? -4.0f : 4.0f;
        for (var i=0; i<12; i++) {
            var a = i * 30 * RAD;
            dot(dc,227 + r*Math.sin(a),227 - r*Math.cos(a),i%3==0 ? 3 : 1.5f,0x82947b);
        }
        shape(dc,[shift-2,-18.0f,shift-2,-118.0f,shift,-128.0f,shift+2,-118.0f,shift+2,-18.0f],
              227,227,hourAngle(hour,minute),0xa7b599);
        shape(dc,[shift-1.5f,-22.0f,shift-1.5f,-188.0f,shift,-198.0f,shift+1.5f,-188.0f,shift+1.5f,-22.0f],
              227,227,minuteAngle(minute,0),0xa7b599);
    }

    function onUpdate(dc as Dc) as Void {
        var now = System.getClockTime();
        dc.setAntiAlias(true);
        if (_dim) {
            ambient(dc,now.hour,now.min);
        } else {
            if (_dial == null) {
                _dial = WatchUi.loadResource(Rez.Drawables.Dial) as BitmapType;
            }
            dc.drawBitmap(0,0,_dial as BitmapType);
            var elapsed = _chrono.elapsed(Time.now().value());
            counter(dc,131,227,now.sec * 6);
            counter(dc,323,227,(elapsed / 60) % 30 * 12);
            counter(dc,227,323,elapsed / 120.0f);
            hand(dc,227,227,hourAngle(now.hour,now.min),HOUR,HOURLUME);
            dot(dc,227,227,19.7f,STEEL);
            dot(dc,227,227,17.8f,WHITE);
            hand(dc,227,227,minuteAngle(now.min,now.sec),MINUTE,MINUTELUME);
            hand(dc,227,227,elapsed % 60 * 6,CHRONO,ARROW);
            pivot(dc,227,227,10.5f);
        }
        dc.setAntiAlias(false);
    }

    function onHide() as Void { _dial = null; }

    function onEnterSleep() as Void {
        _dial = null;
        _dim = true;
        WatchUi.requestUpdate();
    }

    function onExitSleep() as Void {
        _dim = false;
        WatchUi.requestUpdate();
    }
}
