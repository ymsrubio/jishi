#!/bin/sh
# Usage: doctor.sh <port> <checkout>
port=${1:?port} dir=$(cd "${2:?checkout}" && pwd -P) || exit 1
pid=$(lsof -tiTCP:"$port" -sTCP:LISTEN | head -1)
[ -n "$pid" ] || { echo "FAIL nothing listens on $port"; exit 1; }
cwd=$(lsof -a -p "$pid" -d cwd -Fn | sed -n 's/^n//p')
[ "$cwd" = "$dir" ] || { echo "FAIL port $port serves $cwd, not $dir"; exit 1; }
curl -sf "http://localhost:$port/jishi/" | grep -q '<title>jishi</title>' || { echo "FAIL page is not jishi"; exit 1; }
echo "OK pid $pid serves $dir at http://localhost:$port/jishi/ ($(git -C "$dir" rev-parse --short HEAD))"
