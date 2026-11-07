#!/bin/bash
set -eu
sudo /usr/local/bin/init-firewall.sh
socat TCP-LISTEN:3021,bind=127.0.0.1,reuseaddr,fork TCP:host.docker.internal:3001 &

for _ in $(seq 50); do
  ss -ltn | grep -q '127.0.0.1:3021 ' && break
  sleep 0.1
done

ss -ltn | grep -q '127.0.0.1:3021 ' || { echo "hook forwarder did not start" >&2; exit 1; }
exec claude --settings /dashboard/settings.json