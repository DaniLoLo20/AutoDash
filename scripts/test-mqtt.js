const mqtt = require('mqtt');
const v = 'fbb00f3b-5d93-4284-ba1a-03183befaaa9';
const payload = JSON.stringify({
  vehicleId: v, timestamp: new Date().toISOString(), source: 'test-pipeline',
  checkEngine: false, dtcCount: 0,
  data: { speed:72.5, rpm:2900, engineTemp:91.2, intakeTemp:22.8,
          batteryVoltage:14.3, engineLoad:50.0, throttlePosition:25.0,
          mafFlow:9.5, manifoldPressure:104.0, fuelInstant:8.5, fuelAverage:9.1, runtime:5678 }
});
const c = mqtt.connect('mqtt://mosquitto:1883');
c.on('connect', () => { c.publish('autodash/vehicles/'+v+'/telemetry', payload, {qos:1}, () => { console.log('OK'); setTimeout(()=>c.end(),300); }); });
c.on('error', e => { console.error(e.message); process.exit(1); });
setTimeout(()=>process.exit(1),5000);