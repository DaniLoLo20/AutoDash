#!/bin/bash
# AutoDash - Start Platform
set -e

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; RED='\033[0;31m'; NC='\033[0m'

echo -e "${CYAN}"
echo "   ___       __        ____            __  "
echo "  / _ |__ __/ /____   / __ \\___ ____ / /  "
echo " / __ / // / __/ _ \\ / /_/ / _ \`(_-</ _ \\ "
echo "/_/ |_\\_,_/\\__/\\___/_\\____/\\_,_/___/_//_/ "
echo -e "${NC}"
echo -e "${CYAN}Vehicle Telemetry Platform v0.1.0${NC}"
echo ""

command -v docker &>/dev/null || { echo -e "${RED}Docker not found${NC}"; exit 1; }

if [ ! -f ".env" ]; then
  echo -e "${YELLOW}Copying .env.example → .env${NC}"
  cp .env.example .env
fi

echo -e "${YELLOW}Building images…${NC}"
docker compose build --parallel

echo -e "${YELLOW}Starting infrastructure…${NC}"
docker compose up -d postgres mosquitto
sleep 8

echo -e "${YELLOW}Starting application services…${NC}"
docker compose up -d backend obd-service frontend nginx

echo -e "${YELLOW}Starting monitoring…${NC}"
docker compose up -d prometheus grafana

echo ""
echo -e "${GREEN}✓ AutoDash is running!${NC}"
echo ""
echo -e "  Frontend:   ${GREEN}http://localhost:3000${NC}"
echo -e "  API:        ${GREEN}http://localhost:3001/api/v1${NC}"
echo -e "  Swagger:    ${GREEN}http://localhost:3001/api/v1/docs${NC}"
echo -e "  Grafana:    ${GREEN}http://localhost:3003${NC}"
echo -e "  MQTT:       ${GREEN}mqtt://localhost:1883${NC}"
echo ""
echo -e "  Credentials: admin@autodash.local / AutoDash2024!"
