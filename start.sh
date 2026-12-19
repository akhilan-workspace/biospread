#!/usr/bin/env sh
# Installs the packages once, then starts BioSpread at http://localhost:5173
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm install || exit 1
npm run dev
