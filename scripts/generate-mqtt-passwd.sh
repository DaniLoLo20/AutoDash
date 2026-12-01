#!/bin/bash
# Generate mosquitto passwd file using Docker

docker run --rm eclipse-mosquitto:2.0 sh -c "
  mosquitto_passwd -c -b /tmp/passwd autodash 'AutoDash_MQTT_P@ss!' && \
  mosquitto_passwd -b /tmp/passwd obd-service 'OBD_Service_P@ss!' && \
  cat /tmp/passwd
" > ./mqtt/config/passwd

echo "passwd file generated at ./mqtt/config/passwd"
