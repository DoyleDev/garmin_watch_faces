import Toybox.Lang;
import Toybox.Test;

(:test)
function testCycle(logger as Logger) as Boolean {
    // A full spatial cycle is twelve hours. The planet returns every minute.
    var expected = [[150,196],[288,240],[291,143],[227,226]];
    var periods = [21600,43200,14400,60];
    for (var i=0; i<4; i++) {
        var start = position(i,0);
        var end = position(i,periods[i]);
        Test.assertEqual(start[0],end[0]);
        Test.assertEqual(start[1],end[1]);
        var aligned = position(i,38322);
        Test.assertEqual(aligned[0],expected[i][0]);
        Test.assertEqual(aligned[1],expected[i][1]);
        var quarter = position(i,38322 + periods[i]/4);
        Test.assert(quarter[0] != aligned[0]);
    }
    return true;
}

(:test)
function testEra(logger as Logger) as Boolean {
    Test.assert(!chaotic(0));
    Test.assertEqual(duration(remaining(0)),"0001:45:00");
    for (var i=0; i<8; i++) {
        var edge = 6300+i*10800;
        Test.assertEqual(chaotic(edge),i%2==0);
        Test.assert(chaotic(edge-1)!=chaotic(edge));
        Test.assertEqual(remaining(edge-1),1);
        Test.assertEqual(duration(remaining(edge)),"0003:00:00");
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
    Test.assertEqual(duration(remaining(36758)),"0000:32:22");
    return true;
}

(:test)
function testInstruments(logger as Logger) as Boolean {
    Test.assertEqual(altitudeText(100.0f,true),"328");
    Test.assertEqual(altitudeText(null,false),"--");
    Test.assertEqual(pressureText(101425),"1014 hPa");
    Test.assertEqual(pressureText(null),"--");
    Test.assertEqual(stepText(12002),"12,002");
    Test.assertEqual(stepText(0),"0");
    Test.assertEqual(stepText(null),"--");
    Test.assertEqual(fraction(15000,0,10000),100);
    Test.assertEqual(fraction(-90,0,4000),0);
    Test.assertEqual(fraction(10,20,60),50);
    Test.assertEqual(fraction(null,0,200),0);
    return true;
}
