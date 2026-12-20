import Toybox.Application;
import Toybox.Lang;
import Toybox.WatchUi;

class CampixelsApp extends Application.AppBase {
    private var _face as CampixelsView?;

    function initialize() {
        AppBase.initialize();
    }

    function getInitialView() as [Views] or [Views, InputDelegates] {
        var face = new CampixelsView();
        _face = face;
        return [face];
    }

    function onSettingsChanged() as Void {
        var face = _face;
        if (face != null) {
            face.readSettings();
            WatchUi.requestUpdate();
        }
    }
}
