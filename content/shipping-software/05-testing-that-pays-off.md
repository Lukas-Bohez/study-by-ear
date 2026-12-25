# Testing that actually pays off
% Unit, integration, and end-to-end tests: testing behaviour not internals
> Bad tests break every time you tidy your code while missing real outages. Good tests give you the courage to refactor fearlessly and ship on Friday afternoon.

## Three layers of confidence
Different tests buy different kinds of confidence at different speeds.

Unit tests check one small pure function or rule in isolation—calculating tax, parsing dates, formatting speech—and finish in milliseconds. They pinpoint the exact line that broke.

Integration tests check how pieces work together with real wiring: an HTTP handler talking through middleware to a real test database. They catch the bugs that hide in the seams between modules, like broken SQL queries, missing headers, or wrong status codes.

End-to-end tests drive a real browser across a critical user journey—signing in, playing a level, saving a score. They are slower, so keep them focused on the handful of flows that would ruin your day if they broke.

## Test behaviour, not private internals
The fastest way to make a team hate tests is asserting on private helper names and mock call counts instead of observable outcomes.

Ask: what does the caller or user actually care about? Given these inputs, did the endpoint return 201 and store the order? Did clicking "Listen to" update the setting and save it?

When tests check public behaviour, you can rewrite the entire internal implementation cleanly and watch every green check mark prove you broke nothing.

## Beware flaky tests and vanity coverage
A flaky test—one that fails randomly once every ten runs because of a race condition or hardcoded `sleep`—destroys trust faster than having no test at all. People start clicking retry blindly and stop noticing real failures.

And remember that one hundred percent line coverage only proves every line ran; it does not prove you checked edge cases, empty inputs, or error paths. Aim for meaningful assertions on risky logic rather than chasing a hollow percentage.

## Is this true?
**Q.** Should you replace every real database call in integration tests with fake in-memory mocks?

No. Over-mocking only proves your code matches your own fake assumptions. Using a real temporary SQLite or containerised database catches real schema, constraint, and query bugs.

**Q.** Why are hardcoded `sleep` timers a common cause of flaky browser tests?

Because a slow machine or busy CI runner might take slightly longer than your timer. Wait for the actual DOM state or element to appear instead.

```quiz
? What is the biggest flaw with tests tightly coupled to private internal functions?
+ Refactoring code breaks the tests even when external behaviour is still completely right
- They run too quickly
- They catch too many production bugs
! Testing public behaviour lets you improve internals without rewriting tests.
? Which kind of test best catches broken SQL queries, middleware order, and HTTP status codes together?
+ An integration test against a real test database and HTTP router
- Checking syntax highlighting in an editor
- A mock that always returns true
! Integration tests verify the real seams where most web bugs hide.
? Why are flaky tests so dangerous to a software team?
+ Developers stop trusting test failures and begin ignoring real regressions
- Flaky tests increase code coverage artificially
- They make Git commits larger
! Fix or quarantine flaky tests immediately so red always means stop.
```
