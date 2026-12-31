#!/bin/bash
# Prints the processes below the given one, their threads, and the stacks of the browser processes.
tree() { for c in $(pgrep -P "$1"); do echo "$c"; tree "$c"; done; }
pids=$(tree "$1")
ps -o pid,ppid,stat,etimes,pcpu,rss,comm -p "$(echo $pids | tr ' ' ',')"
uptime
web=$(for p in $pids; do grep -qi webprocess /proc/$p/comm /proc/$p/cmdline 2>/dev/null && echo $p; done)
for p in $web; do echo "=== threads of $p"; top -H -b -n 2 -d 1 -p "$p" | tail -n +8 | awk '$9 > 0 || NR < 12' | tail -60; done
for p in $web; do echo "=== states of $p"; ps -L -o tid,stat,pcpu,time,wchan:32,comm -p "$p"; done
for p in $web; do echo "=== stacks of $p"; sudo timeout 60 gdb -p "$p" -batch -nx -ex "set pagination off" -ex "set print frame-arguments none" -ex "thread apply all bt 40" 2>&1 | grep -vE "^\[New LWP|warning:|debuginfod" ; done
