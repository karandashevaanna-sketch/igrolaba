#!/bin/zsh
cd "$(dirname "$0")"
if /usr/bin/curl --max-time 2 --silent --fail http://127.0.0.1:8844/api/status >/dev/null; then
  open http://127.0.0.1:8844
else
  (sleep 2; open http://127.0.0.1:8844) &
  node --use-system-ca --use-env-proxy server.mjs
fi
