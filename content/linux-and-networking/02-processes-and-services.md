# Processes, ports, and systemd
% Linux processes, ports, systemd services, and journalctl logs
> Running a web server in your terminal works until you close the laptop lid. Knowing how Linux tracks processes and manages services is what turns a script into a real server.

## Every running program is a process
When you start a program, the Linux kernel creates a process and hands it a number called a PID, short for process ID.

Processes talk and stop through signals. Pressing Control C sends an interrupt signal asking the program politely to clean up and exit. Sending `SIGTERM` is the polite knock servers expect during a restart so they can finish active requests before shutting down. `SIGKILL` pulls the plug instantly with no cleanup, reserved only for frozen programs.

## Listening on a port
A server process claims a port number on the machine so incoming network packets know which program should receive them.

Only one process can bind to the same IP address and port at the same time. If your app refuses to start with "address already in use", an older copy of your server—or another service—is already sitting on that port.

## Keeping services alive with systemd
You never want your website to die just because you closed your SSH terminal or the power blinked.

Modern Linux distributions use systemd to start, monitor, restart, and log background services. You write a short unit file describing which binary to run, which unprivileged user should own it, and when to restart it if it crashes.

```ini
[Service]
User=qts
ExecStart=/usr/local/bin/qts-site
Restart=always
```

Now three commands run your whole operations life: `systemctl status` shows whether it is healthy, `systemctl restart` rolls out a fresh binary cleanly, and `journalctl` streams its logs with timestamps and filters.

## Is this true?
**Q.** Should you normally stop a web server with `kill -9`?

No. That sends `SIGKILL`, which kills the process instantly without closing database files or finishing in-flight requests. Always try a normal stop or `systemctl restart` first.

**Q.** Can two different web servers listen on port 8080 on the exact same IP address at once?

No. One port on one address belongs to one listener at a time. To host several apps on port 443, put a reverse proxy in front of them.

```quiz
? What is the difference between SIGTERM and SIGKILL?
+ SIGTERM asks a program to shut down cleanly; SIGKILL terminates it immediately without cleanup
- SIGKILL restarts the service automatically while SIGTERM deletes it
- They are identical signals with different spellings
! Graceful shutdown lets servers flush writes and finish active requests.
? Why run a web app as a systemd service instead of leaving it in a terminal window?
+ It starts on boot, restarts on crashes, runs as a limited user, and records structured logs
- Systemd automatically translates Python into Go
- Terminal windows cannot open TCP ports
! A service manager keeps your site running long after you log out.
? Which command shows logs collected by systemd for a service?
+ journalctl
- chmod
- mkdir
! Running journalctl with dash u and the service name shows its exact output and errors.
```
