# Monolith, microservices, or your own box
% Monolith vs microservices vs serverless vs self-hosting
> Writing the app is only half the story. Deciding whether to keep it in one deployable unit or split it across ten services—and where to run it—can save or waste months of your life.

## The modular monolith
A monolith means your whole application is built and deployed as one unit. That word picked up a bad reputation only because people confused a monolith with a tangled ball of mud.

A modular monolith keeps clean folders and boundaries inside one codebase—accounts, billing, games, chat—while sharing one deployment, one database transaction, and ordinary function calls between modules.

Function calls do not time out over the network. Debugging takes one stack trace instead of chasing logs across twelve containers. For almost every startup, student project, and small-to-medium team, a modular monolith is the fastest, sanest place to start.

## When microservices earn their keep
Microservices split an app into separate deployed services that talk over the network.

They make sense when dozens of teams are stepping on each other's deployments, or when one specific piece—say, video encoding or AI inference—needs radically different hardware and scaling from the rest of the app.

Before you hit that scale, microservices trade simple code problems for hard distributed-systems problems: partial failures, network latency, version mismatches, and complex deployment pipelines.

## Serverless versus an always-on server
Serverless functions spin up on demand when a request arrives and scale down to zero when nobody visits. That is wonderful for spiky traffic, scheduled webhooks, or prototypes with unpredictable bursts.

The catch is cold starts, short execution limits, tricky WebSocket state, and bills that can spike sharply if a bug loops or a post goes viral.

An always-on server—a modest cloud VPS or even a Raspberry Pi sitting on your desk—gives you predictable flat cost, persistent in-memory state for live games and chat, local SQLite files, and full control over every process. The trade-off is that you own updates, firewalls, and backups.

## Build for today, keep doors open for tomorrow
The best architecture is rarely the most impressive diagram on a whiteboard. Keep modules clean inside one deployable app, put a reverse proxy in front of it, and only split out a service when a real bottleneck proves you need it.

## If the teacher asks
**Q.** What is the difference between a modular monolith and a messy monolith?

Both deploy as a single unit, but a modular monolith enforces clear internal boundaries between features so each module owns its logic and data access. That gives you the simplicity of one deployment without turning the codebase into spaghetti.

**Q.** Why can starting with microservices slow down a small team?

Every internal call becomes a network call that can fail, time out, or get out of sync. A small team ends up spending its energy on orchestration, deployment pipelines, and distributed debugging instead of building features.

**Q.** What is the main trade-off between serverless hosting and an always-on VPS or home server?

Serverless removes server maintenance and scales to zero when idle, but introduces cold starts, stateless limits, and usage-based billing. An always-on box gives predictable flat cost and persistent state in exchange for managing updates and backups yourself.

```quiz
? Why is a modular monolith usually the best starting point for a new project?
+ One deployment, fast in-process calls, and simple debugging while keeping clean code boundaries
- It prevents you from ever adding tests
- It forbids using a database
! You can always extract a busy module into its own service once real traffic justifies it.
? Which workload is a natural fit for extracting a separate service?
+ Heavy video transcoding that needs GPU machines separate from the main web API
- Formatting a user's display name on a profile card
- Rendering a static About page
! Radically different hardware or scaling needs are a genuine reason to split.
? What is a common limitation of serverless functions for real-time multiplayer games?
+ Short execution lifetimes and stateless cold starts make persistent live rooms awkward
- Serverless functions cannot return JSON
- They only run in Firefox
! Always-on processes keep live rooms and WebSockets simple and responsive.
```
