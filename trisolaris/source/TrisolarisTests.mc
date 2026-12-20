import Toybox.Lang;
import Toybox.Test;

(:test)
function testCycle(logger as Logger) as Boolean {
    // A full spatial cycle is twelve hours. The planet returns every minute.
    var periods = [21600,43200,14400,60];
    for (var i=0; i<4; i++) {
        var start = position(i,0);
        var end = position(i,periods[i]);
        Test.assertEqual(start[0],end[0]);
        Test.assertEqual(start[1],end[1]);
        var opposite = position(i,periods[i]/2);
        Test.assertEqual(start[0]+opposite[0],454);
        Test.assertEqual(start[1]+opposite[1],460);
    }
    return true;
}

(:test)
function testEra(logger as Logger) as Boolean {
    Test.assert(!chaotic(0));
    Test.assertEqual(duration(remaining(0)),"01:45:00");
    for (var i=0; i<8; i++) {
        var edge = 6300+i*10800;
        Test.assertEqual(chaotic(edge),i%2==0);
        Test.assert(chaotic(edge-1)!=chaotic(edge));
        Test.assertEqual(remaining(edge-1),1);
        Test.assertEqual(duration(remaining(edge)),"03:00:00");
    }
    Test.assertEqual(remaining(86399),remaining(0)+1);
    return true;
}

(:test)
function testWatchTime(logger as Logger) as Boolean {
    Test.assertEqual(clockHour(0,false),12);
    Test.assertEqual(clockHour(12,false),12);
    Test.assertEqual(clockHour(23,false),11);
    Test.assertEqual(clockHour(23,true),23);
    Test.assertEqual(duration(remaining(36758)),"00:32:22");
    return true;
}

(:test)
function testInstruments(logger as Logger) as Boolean {
    Test.assertEqual(altitudeText(100.0f,true),"328");
    Test.assertEqual(altitudeText(null,false),"--");
    Test.assertEqual(temperature(0,true),"32°F");
    Test.assertEqual(temperature(null,false),"--");
    Test.assertEqual(fraction(15000,0,10000),100);
    Test.assertEqual(fraction(-90,0,4000),0);
    Test.assertEqual(fraction(10,20,60),50);
    Test.assertEqual(fraction(null,0,200),0);
    return true;
}
