#!/usr/bin/env python3
"""iCube Ultra finta su una porta seriale virtuale, per provare il vero percorso USB senza macchina (solo Linux/macOS)."""
import os, pty, subprocess, sys, threading, tty
m, s = pty.openpty(); tty.setraw(m); tty.setraw(s); print(os.ttyname(s), flush=True)
p = subprocess.Popen([sys.argv[1], '--finta', *sys.argv[2:]], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=sys.stderr)
def su():
    while (d := os.read(m, 4096)): p.stdin.write(d); p.stdin.flush()
threading.Thread(target=su, daemon=True).start()
while (d := p.stdout.read1(4096)): os.write(m, d)
