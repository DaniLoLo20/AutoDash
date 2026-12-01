#!/bin/bash
# AutoDash - Setup MQTT Passwords
# Run this inside the mosquitto container or locally with mosquitto_passwd

set -e

PASSWD_FILE="./mqtt/config/passwd"

echo "Creating MQTT password file..."

# Create password file
docker run --rm \
  eclipse-mosquitto:2.0 \
  mosquitto_passwd -c -b /tmp/passwd autodash "AutoDash_MQTT_P@ss!"

docker run --rm \
  eclipse-mosquitto:2.0 \
  mosquitto_passwd -b /tmp/passwd obd-service "OBD_Service_P@ss!"

echo "Copying password file..."
docker cp autodash-mosquitto:/tmp/passwd $PASSWD_FILE 2>/dev/null || \
  mosquitto_passwd -c -b $PASSWD_FILE autodash "AutoDash_MQTT_P@ss!"

echo "MQTT passwords configured."
