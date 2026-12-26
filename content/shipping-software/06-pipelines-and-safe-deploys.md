# CI/CD, feature flags, and safe deploys
% Continuous integration, atomic deploys, migrations, and rollbacks
> Shipping should feel boring, repeatable, and reversible—never like defusing a bomb at midnight. A few small habits make deploying ten times a day safer than deploying once a month.

## Continuous integration: a robot gatekeeper
Continuous integration, or CI, runs your build, linter, and test suite automatically in a clean environment on every push and pull request.

That catches the classic "forgot to commit one file" or "works only because I had an old package installed locally" mistake before broken code ever reaches `main`.

## Atomic installs and fast rollbacks
Copying files one by one over a live server leaves visitors hitting half-old, half-new code mid-upload.

Instead, build the finished binary or asset directory to a temporary path first, verify it builds cleanly, and swap it into place atomically—using `install` or a symlink swap—followed by a graceful service restart.

Keep the previous working binary or container tag ready so if metrics spike or errors appear right after launch, you can roll back in ten seconds and debug calmly offline instead of panicking in production.

## Safe database migrations
Code can roll back in seconds; a dropped database column cannot.

When changing a live schema, use the expand-and-contract pattern. First, add the new column while keeping the old one alive. Second, deploy code that writes to both and reads the new one. Only once everything runs smoothly do you clean up the old column in a later deploy. Both the old and new versions of your server can run safely side by side during the rollout.

## Feature flags decouple deploy from release
A feature flag is a simple switch that hides an unfinished feature behind a config check or admin account.

That lets you merge small, tested pieces into `main` every day instead of nursing a giant month-old branch—and flip the feature on for everyone the moment it is ready, or flip it straight back off if something misbehaves.

## Is this true?
**Q.** Does shipping smaller changes more frequently make deployments riskier or safer?

Safer. Smaller changes have smaller blast radii, make the cause of any surprise immediately obvious, and are trivial to roll back.

**Q.** Should you rename and drop an active database column in the exact same step as deploying code that stops using it?

No. During the seconds while old instances are still serving requests, they will crash trying to read the dropped column. Add first, migrate traffic, and remove later.

```quiz
? What is the main purpose of Continuous Integration (CI)?
+ Automatically building and testing every change in a clean environment before merging
- Writing commit messages automatically with no human input
- Replacing version control completely
! CI catches missing files, broken builds, and regressions before they hit production.
? Why does the expand-and-contract pattern keep database migrations safe during live deploys?
+ Both old and new versions of the app remain compatible with the schema throughout the rollout
- It deletes the database before every restart
- It turns SQL tables into CSV files
! Never break the currently running version of your server before the new version takes over.
? How do feature flags reduce release risk?
+ You can deploy code safely while keeping a feature off, then toggle it on or off without redeploying
- They encrypt your TLS certificates automatically
- They remove the need for backups
! Separating deployment from user release makes launches calm and reversible.
```
