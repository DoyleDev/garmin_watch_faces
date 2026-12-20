import Toybox.Lang;
import Toybox.Test;
import Toybox.Weather;

(:test)
function clockBoundaries(logger as Logger) as Boolean {
    Test.assertEqual(clockHour(0, true), 0);
    Test.assertEqual(clockHour(0, false), 12);
    Test.assertEqual(clockHour(12, false), 12);
    Test.assertEqual(clockHour(23, false), 11);
    Test.assertEqual(clockHour(23, true), 23);
    return true;
}

(:test)
function unitsAndMissingValues(logger as Logger) as Boolean {
    Test.assertEqual(temperature(null, false), "--");
    Test.assertEqual(temperature(0, true), "32°F");
    Test.assertEqual(temperature(-11, false), "-11°C");
    Test.assertEqual(altitudeText(100.0, true), "328");
    Test.assertEqual(altitudeText(4694.8, true), "15403");
    Test.assertEqual(altitudeText(-40, false), "-40");
    Test.assertEqual(altitudeText(null, true), "--");
    Test.assertEqual(valueText(null), "--");
    Test.assertEqual(valueText(0), "0");
    Test.assertEqual(valueText(12406), "12406");
    return true;
}

(:test)
function skySymbols(logger as Logger) as Boolean {
    Test.assertEqual(skyIndex(null, 9), 0);
    Test.assertEqual(skyIndex(Weather.CONDITION_CLEAR, 5), 8);
    Test.assertEqual(skyIndex(Weather.CONDITION_CLEAR, 6), 1);
    Test.assertEqual(skyIndex(Weather.CONDITION_PARTLY_CLOUDY, 17), 2);
    Test.assertEqual(skyIndex(Weather.CONDITION_PARTLY_CLOUDY, 18), 9);
    Test.assertEqual(skyIndex(Weather.CONDITION_RAIN, 11), 4);
    Test.assertEqual(skyIndex(Weather.CONDITION_SNOW, 2), 5);
    Test.assertEqual(skyIndex(Weather.CONDITION_THUNDERSTORMS, 13), 6);
    return true;
}
