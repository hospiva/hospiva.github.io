#!/bin/bash
# Prints the crashed thread of the first core files.
ls -la /tmp/cores | head -20
export DEBUGINFOD_URLS="https://debuginfod.ubuntu.com"
for c in $(ls /tmp/cores/core.* 2>/dev/null | head -4); do
  exe=$(find ~/.cache/ms-playwright/webkit-* -type f -name "$(basename "$c" | cut -d. -f2)*" | head -1)
  echo "=== $c $exe"
  timeout 200 gdb -batch -nx -ex "set debuginfod enabled on" -ex "set pagination off" -ex "info sharedlibrary gst" -ex "bt 60" -ex "thread 2" "$exe" "$c" 2>&1 | grep -vE "New LWP|Downloading" | tail -120
done
