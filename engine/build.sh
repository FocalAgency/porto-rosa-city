#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
"${ZIG:-zig}" c++ -target wasm32-freestanding -O3 -nostdlib -fno-exceptions -fno-rtti \
  -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all engine/life.cpp -o src/life.wasm
