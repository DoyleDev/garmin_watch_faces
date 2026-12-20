import Toybox.Application;
import Toybox.Lang;
import Toybox.Time;
import Toybox.WatchUi;

class SpeedmasterApp extends Application.AppBase {
    function initialize() {
        AppBase.initialize();
    }

    function getInitialView() as [Views] or [Views, InputDelegates] {
        var chrono = new Stopwatch();
        var saved = Application.Storage.getValue("chrono");
        if (saved instanceof Array && saved.size() == 2 &&
            saved[0] instanceof Number && saved[1] instanceof Number) {
            chrono.restore(saved[0] as Number, saved[1] as Number);
        }
        return [new SpeedmasterView(chrono), new ChronoDelegate(chrono)];
    }
}

class ChronoDelegate extends WatchUi.WatchFaceDelegate {
    private var _chrono as Stopwatch;

    function initialize(chrono as Stopwatch) {
        WatchFaceDelegate.initialize();
        _chrono = chrono;
    }

    (:debug)
    function logChange(x as Number, y as Number) as Void {
        Toybox.System.println("Press " + x + "," + y + " start " + _chrono.started + " saved seconds " + _chrono.accumulated);
    }

    function onPress(event as ClickEvent) as Boolean {
        var point = event.getCoordinates();
        if (self has :logChange) { logChange(point[0], point[1]); }
        if (!_chrono.press(point[0], point[1], Time.now().value())) {
            return false;
        }
        Application.Storage.setValue("chrono", [_chrono.accumulated, _chrono.started]);
        WatchUi.requestUpdate();
        return true;
    }
}
