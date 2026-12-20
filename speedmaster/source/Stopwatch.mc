import Toybox.Lang;

// The registers repeat every twelve hours. Only user actions write to storage.
// UTC timestamps let a running chronograph continue across sleep and reloads.
class Stopwatch {
    var accumulated as Number = 0;
    var started as Number = 0;

    function initialize() {}

    function restore(seconds as Number, start as Number) as Void {
        accumulated = seconds;
        started = start;
    }

    function elapsed(now as Number) as Number {
        if (started == 0 || now < started) { return accumulated; }
        return (accumulated + (now - started) % 43200) % 43200;
    }

    function press(x as Number, y as Number, now as Number) as Boolean {
        var dx = x - 227;
        var dy = y - 227;
        if ((dx-96)*(dx-96) + dy*dy <= 65*65) {
            if (started == 0) {
                started = now;
            } else {
                accumulated = elapsed(now);
                started = 0;
            }
            return true;
        }
        if (dx*dx + (dy-96)*(dy-96) <= 65*65 && started == 0) {
            accumulated = 0;
            return true;
        }
        return false;
    }
}
