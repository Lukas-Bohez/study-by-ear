# Containers, Docker, and real backups
% Docker containers vs virtual machines, volumes, and 3-2-1 backups
> "It works on my machine" used to end arguments and start outages. Containers package your app with its exact environment—and good backups make sure one bad day never erases your work.

## Containers are not virtual machines
A virtual machine pretends to be a whole separate computer, complete with its own full operating system kernel and gigabytes of memory overhead.

A Linux container shares the host machine's kernel, while isolating its own filesystem, processes, and network using kernel features called namespaces and cgroups. Think of apartments inside one building instead of building a separate house for every room.

That is why a container starts in a fraction of a second and uses almost no extra RAM compared to running the app directly.

## Images, containers, and volumes
An image is a read-only blueprint built from a Dockerfile: base Linux layer, runtime, dependencies, and your compiled app. A container is a live running instance stamped from that blueprint.

Here is the rule that catches every beginner once: anything written inside a container's own layer vanishes when you replace the container during an upgrade.

Databases, uploads, and user data must live outside the container in a mounted volume or host folder so upgrading your app image never wipes your data.

## Docker Compose for multi-part apps
Real apps often need two or three pieces talking together—an API, a database, and a cache. Docker Compose lets you describe all of them in one readable file and start or update the whole stack with one command, on a private internal network where services find each other by name.

## The 3-2-1 backup rule
Hardware eventually dies, SD cards wear out, and humans eventually run the wrong delete command.

The classic 3-2-1 rule is simple: keep three copies of important data, on two different kinds of media, with at least one copy stored off-site away from the server itself.

And remember the golden rule of backups: a backup you have never practised restoring is not a backup—it is a wish.

## Is this true?
**Q.** Is a RAID disk mirror a backup?

No. RAID protects against a single drive dying, but if you accidentally delete a table or ransomware encrypts your files, RAID faithfully copies the disaster to the second disk instantly.

**Q.** If you recreate a Docker container with a newer image, does data stored in a named volume survive?

Yes. Named volumes and host bind mounts live independently of the container lifecycle.

```quiz
? How does a Docker container differ from a full virtual machine?
+ A container shares the host Linux kernel with lightweight isolation instead of booting a second full OS
- A container cannot run network servers
- A virtual machine has no operating system
! Sharing the host kernel makes containers start in milliseconds with tiny overhead.
? Where should database files live when running a database in Docker?
+ In a persistent volume or host directory mounted into the container
- Inside the container's temporary writable layer
- Inside the Dockerfile comments
! Container layers are disposable; volumes keep data safe across upgrades.
? What does the "1" in the 3-2-1 backup rule stand for?
+ At least one backup copy stored off-site away from the main machine
- Running backups once a year
- Keeping only one copy to save disk space
! An off-site copy survives fire, theft, or a dead home server.
```
