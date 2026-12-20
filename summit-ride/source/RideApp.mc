import Toybox.Application;
import Toybox.WatchUi;

class RideApp extends Application.AppBase {
    function initialize() {
        AppBase.initialize();
    }

    function getInitialView() as [Views] or [Views, InputDelegates] {
        return [new RideView()];
    }
}
