import Toybox.Lang;
import Toybox.Test;

// Exercise touch coordinates in native 454 px screen space, including the gap
// where the two enlarged registers nearly meet.
(:test)
function testTouchRegions(logger as Logger) as Boolean {
    var sw = new Stopwatch();
    Test.assert(!sw.press(227,227,100));
    Test.assert(!sw.press(131,227,100));
    Test.assert(!sw.press(275,275,100));
    Test.assert(sw.press(323,227,100));
    Test.assert(!sw.press(227,323,101));
    Test.assert(sw.press(323,227,137));
    Test.assertEqual(sw.elapsed(141),37);
    Test.assert(sw.press(227,323,142));
    Test.assertEqual(sw.elapsed(143),0);
    return true;
}

(:test)
function testPauseResume(logger as Logger) as Boolean {
    var sw = new Stopwatch();
    sw.press(320,220,1000);
    Test.assertEqual(sw.elapsed(1059),59);
    sw.press(320,220,1060);
    Test.assertEqual(sw.elapsed(1170),60);
    sw.press(320,220,1200);
    Test.assertEqual(sw.elapsed(1201),61);
    sw.press(320,220,1210);
    Test.assertEqual(sw.elapsed(2000),70);
    return true;
}

(:test)
function testRestoreAndWrap(logger as Logger) as Boolean {
    var sw = new Stopwatch();
    sw.restore(45,100);
    Test.assertEqual(sw.elapsed(115),60);
    Test.assertEqual(sw.elapsed(100+43200-45),0);
    Test.assertEqual(sw.elapsed(100+86400),45);
    sw.restore(3600,0);
    Test.assertEqual(sw.elapsed(86400),3600);
    return true;
}

(:test)
function testAnalogTime(logger as Logger) as Boolean {
    Test.assertEqual(hourAngle(0,0),0.0f);
    Test.assertEqual(hourAngle(12,0),0.0f);
    Test.assertEqual(hourAngle(22,8),304.0f);
    Test.assertEqual(minuteAngle(8,0),48.0f);
    Test.assertEqual(minuteAngle(59,30),357.0f);
    return true;
}
