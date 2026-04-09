#!/bin/bash
cd /home/yoda/PortalDha/server
exec node server.js >> /var/log/dha-server.log 2>&1
