import Toybox.Lang;
import Toybox.Test;

(:test)
function testClock(logger as Logger) as Boolean {
    Test.assertEqual(hour12(0), 12);
    Test.assertEqual(hour12(1), 1);
    Test.assertEqual(hour12(12), 12);
    Test.assertEqual(hour12(13), 1);
    Test.assertEqual(hour12(23), 11);
    return true;
}

(:test)
function testSky(logger as Logger) as Boolean {
    Test.assertEqual(skyAt(25199, 25200, 63000), NIGHT);
    Test.assertEqual(skyAt(25200, 25200, 63000), DAWN);
    Test.assertEqual(skyAt(28800, 25200, 63000), DAY);
    Test.assertEqual(skyAt(59400, 25200, 63000), DUSK);
    Test.assertEqual(skyAt(63000, 25200, 63000), NIGHT);
    Test.assertEqual(skyAt(0, 72000, 14400), DAY);
    Test.assertEqual(skyAt(21600, null, 68000), DAWN);
    Test.assertEqual(skyAt(64800, 24000, null), NIGHT);
    Test.assertEqual(skyAt(43200, 0, 0), DAY);
    return true;
}

(:test)
function testRoute(logger as Logger) as Boolean {
    Test.assertEqual(trailIndex(0), 0);
    Test.assertEqual(trailIndex(720), 163);
    Test.assertEqual(trailIndex(1439), TRAIL.size() - 1);
    var prev = 0;
    for (var minute=0; minute<1440; minute++) {
        var i = trailIndex(minute);
        Test.assert(i >= prev && i <= prev + 1);
        Test.assert(TRAIL[i]/100 >= TRAIL[163]/100);
        prev = i;
    }
    return true;
}

(:test)
function testReadings(logger as Logger) as Boolean {
    Test.assertEqual(temperature(null, false), "--");
    Test.assertEqual(temperature(-10, false), "-10°");
    Test.assertEqual(temperature(20, true), "68°");
    Test.assertEqual(energy(null), "--");
    Test.assertEqual(energy(2411), "2411");
    Test.assertEqual(energy(100000), "100K");
    return true;
}
