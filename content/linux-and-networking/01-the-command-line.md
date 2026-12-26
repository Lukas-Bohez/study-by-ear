# Living in the terminal
% Linux command line basics: paths, pipes, and permissions
> Clicking through folders works fine until you need to do something a hundred times, or fix a server with no screen. The terminal turns small commands into Lego bricks.

## Everything starts at the root
On Linux, every file and folder hangs under one single tree starting at slash, written `/`. Your own files live under `/home`, system configuration sits in `/etc`, temporary scratch files live in `/tmp`, and logs sit in `/var/log`.

An absolute path starts from the top with a slash, like `/var/www/site`. A relative path starts from wherever you are standing right now, like `static/css`. One dot means here; two dots mean one folder up.

## Small tools joined by pipes
The quiet genius of Unix and Linux is that commands do one tiny job well, and talk to each other through plain text.

Every running command has three streams: standard input coming in, standard output going out, and standard error for warnings and mistakes.

The vertical bar, called a pipe, connects the output of one tool straight into the input of the next.

```bash
grep "ERROR" app.log | sort | uniq -c | sort -nr | head -n 5
```

Read that left to right like a factory belt: keep only error lines, sort them, count duplicates, sort biggest first, and show the top five. Five tiny tools built fifty years ago just answered a production outage in one line.

## Permissions and sudo
Linux never forgets who owns a file. Every file has an owner, a group, and everybody else, each with three switches: read, write, and execute.

If a script or server binary lacks the execute bit, Linux refuses to run it—even if you are the administrator. That single safety check stops random downloaded files from running by accident.

You do your daily work as an ordinary user, and only borrow administrator power for one command at a time with `sudo`. That way a mistyped delete command cannot quietly erase the operating system.

## Is this true?
**Q.** A file on Linux needs the execute permission before it can run as a program. True?

Yes. Unlike systems that decide only by file extension, Linux checks the execute permission bit, which you set with `chmod`.

**Q.** Standard error and standard output always go down a pipe together. True?

No. By default a pipe carries standard output, while error messages still show up on your screen so you do not miss a failure mid-pipeline.

```quiz
? What does a pipe do between two Linux commands?
+ Sends the standard output of the first command into the standard input of the second
- Copies both programs into the home folder
- Runs both commands as root automatically
! Pipes let tiny single-purpose tools snap together into powerful workflows.
? Where do system-wide configuration files usually live on Linux?
+ Under slash etc
- Under slash tmp
- Inside the browser cache
! Slash etc holds host configuration, while slash tmp is cleared on reboot.
? Why should you work as a normal user and use sudo only when needed?
+ It limits the blast radius of typos and rogue scripts
- Root users cannot read text files
- Sudo makes programs compile faster
! Least privilege protects the rest of the machine from everyday mistakes.
```
