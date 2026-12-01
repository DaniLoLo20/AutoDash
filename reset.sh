#!/bin/bash
RED='\033[0;31m'; YELLOW='\033[1;33m'; GREEN='\033[0;32m'; NC='\033[0m'
echo -e "${RED}WARNING: This destroys ALL data including the database.${NC}"
echo -e "${YELLOW}Type RESET to confirm:${NC}"
read -r confirm
[ "$confirm" != "RESET" ] && { echo "Cancelled."; exit 0; }
docker compose down -v --remove-orphans
docker compose build --no-cache
echo -e "${GREEN}Reset complete. Run ./start.sh to restart.${NC}"
