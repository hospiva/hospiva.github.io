#!/bin/bash
# A page with nothing but the same video and a button.
av1=$(cd dist && find . -name 'home-desktop.av1*.mp4' | sed 's/^\.//'); h264=$(cd dist && find . -name 'home-desktop.h264*.mp4' | sed 's/^\.//')
echo "$av1 $h264"; test -n "$av1$h264" || exit 1
{ echo '<!doctype html><meta charset="utf-8"><title>bare</title><video muted playsinline preload="none" width="1280" height="720">'
  [ "$1" = bare-h264 ] || echo "<source src=\"$av1\" type='video/mp4; codecs=\"av01.0.08M.10\"'>"
  echo "<source src=\"$h264\" type=\"video/mp4\"></video><button onclick=\"document.querySelector('video').pause()\" style=\"position:fixed;top:0;left:0\">Stop</button><div style=\"height:8000px\"></div>"; } > dist/bare.html
