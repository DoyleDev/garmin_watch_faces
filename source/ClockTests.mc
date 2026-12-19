import Toybox.Test;
import Toybox.Lang;

(:test)
function clockBoundaries(logger as Logger) as Boolean {
    Test.assertEqual(displayHour(0, false), 12);
    Test.assertEqual(displayHour(12, false), 12);
    Test.assertEqual(displayHour(23, false), 11);
    Test.assertEqual(displayHour(0, true), 0);
    Test.assertEqual(displayHour(23, true), 23);
    return true;
}

(:test)
function skyBoundaries(logger as Logger) as Boolean {
    Test.assert(!isDaylight(5, 6, 18));
    Test.assert(isDaylight(6, 6, 18));
    Test.assert(isDaylight(17, 6, 18));
    Test.assert(!isDaylight(18, 6, 18));
    Test.assert(isDaylight(0, 20, 4));
    Test.assert(!isDaylight(4, 20, 4));
    Test.assert(!isDaylight(12, 6, 6));
    return true;
}

(:test)
function metricFormatting(logger as Logger) as Boolean {
    Test.assertEqual(metricTemperature(null, false), "--");
    Test.assertEqual(metricTemperature(0, true), "32°F");
    Test.assertEqual(metricTemperature(-12, false), "-12°C");
    Test.assertEqual(metricCount(null), "--");
    Test.assertEqual(metricCount(99999), "99999");
    Test.assertEqual(metricCount(100000), "100K");
    return true;
}
