# Tests you can trust
% Unit and integration tests in .NET explained
> A test is a promise that you can check again tomorrow. You learn what to test, how to write it, and how a test can lie to you.

## Arrange, act, assert
```csharp
public class PriceCalculatorTests
{
    [Theory]
    [InlineData(0, 1.00)]
    [InlineData(10, 2.50)]
    [InlineData(200, 20.00)]
    public void Price_follows_the_duration(int minutes, double expected)
    {
        var calculator = new PriceCalculator(start: 1.00m, perMinute: 0.15m, max: 20.00m);

        var price = calculator.For(TimeSpan.FromMinutes(minutes));

        Assert.Equal((decimal)expected, price);
    }
}
```

The test has three parts. You prepare a calculator with a starting price, a price per minute and a maximum. You do one thing: calculate. And you compare the result with what you expect.

The theory runs three times, with different values. Zero minutes costs the starting price. Ten minutes costs two euros fifty. Two hundred minutes would cost thirty one euros, but the maximum is twenty. You are testing the edges on purpose, because that is where mistakes live.

## Which test for what
Think of a pyramid. At the bottom are many unit tests. They check rules, without a database, and they take milliseconds. In the middle are fewer integration tests. They check whether endpoint, service and database fit together. At the top are a few tests through the whole app.

Do not test the framework. That a list can add an item is somebody else's job. Test your own decisions.

## Fakes
A unit test must not depend on a payment service or on the clock. So you replace that part. A stub gives a fixed answer. A mock also remembers how it was called, so that you can check whether an invoice was sent. A fake is a simple but working version, such as a list in memory.

```csharp
var clock = new FakeTimeProvider(new DateTimeOffset(2027, 3, 1, 9, 0, 0, TimeSpan.Zero));
var service = new RideService(rides, prices, clock);

var ride = await service.StartAsync(bikeId, default);
clock.Advance(TimeSpan.FromMinutes(10));
var result = await service.EndAsync(ride.Id, default);

Assert.Equal(2.50m, result.Price);
```

This test does not wait for ten minutes. The clock is a parameter, so the test moves it forward. If the service had read the system time itself, you could not test this well.

## Integration tests
With a web application factory, you start your real API inside the test and send real HTTP requests. You replace only what lies outside, such as the payment service.

Use the same kind of database as in production, for example in a temporary container. The in memory provider of EF does not check relations or unique rules, and it does not run SQL. A test can be green there while the real database refuses.

## If you see this, it is
**`[Fact]`{fact}?** That is a test without parameters. A theory has them.

**`Mock<IPriceCalculator>` with `Setup`?** That tells the mock which answer to give.

**`Verify` with `Times.Once`?** That checks that a method was called exactly once. Use it for effects, such as sending an email, and not for every internal step.

**`Assert.ThrowsAsync`?** That expects an error of a certain type. Do not forget the await in front of it, or the test is finished before anything happens.

**`IClassFixture`?** That shares an expensive start, such as the test server, between the tests in a class.

## Is this true?
**Q.** We have 90 percent coverage, so there are few bugs. True?

No. Coverage says that a line ran. It does not say that anyone checked the result. Try this: change a plus into a minus and run the tests. If everything stays green, that line was covered but not tested.

**Q.** A test checks that the service first calls method A, then B and then C. Good test?

Usually not. It copies the inside of the service. If you improve the code without changing the behaviour, the test breaks. Check the result, or an effect that is visible from outside.

**Q.** My tests pass one by one, but fail together. What is going on?

They share something: a row in the database, a static variable or a file. Give every test its own data, or reset the state before each test. A test may never depend on the order.

## Where does the change go?
**Q.** A customer finds a bug: a ride past midnight gets a negative price. What do you do first?

Write a test that shows the mistake, with a ride from ten to midnight until ten past. See it fail. Then repair the code and see it pass. The test stays, so this mistake cannot come back unnoticed. The likely cause is a calculation with only the time and not the date.

**Q.** Weekend rides get a discount of ten percent. Which tests do you add?

A ride on Friday without discount, and one on Saturday with discount. Then the edges: a ride that starts on Friday and ends on Saturday, and a weekend ride that reaches the maximum. For the edges you first have to ask what the client wants. A test forces you to make that decision.

**Q.** Only administrators may delete a bike. How do you test that?

With an integration test for each kind of visitor. Without login you expect 401. As a customer you expect 403, and the bike still exists. As an administrator you expect 204, and the bike is gone. With only the first two, you would also be happy with an endpoint that always refuses.

## If the teacher asks
**Q.** What do arrange, act and assert mean?

They are the three parts of a test. First I prepare everything, then I do the one thing that I want to test, and then I check the result. If a test has several acts, it is usually several tests.

**Q.** Why do you replace the clock in a test?

Otherwise the result depends on the moment when the test runs. With a fake clock, I decide what time it is. I can then test ten minutes, or midnight, without waiting.

**Q.** What does code coverage tell you, and what not?

It tells me which lines were run by a test. It does not tell me whether the result was checked. So low coverage is a warning, but high coverage is no proof.

```quiz
? What does a theory with three data rows do?
+ It runs the same test three times with different values
- It repeats the test until it passes
- It runs three tests in parallel by default
! It is a compact way to check the edges of a rule.
? Why does the service receive a clock as a parameter?
+ The test can then decide what time it is
- The system clock is not accurate enough
- It makes the service a singleton
! No waiting, and no test that fails only at midnight.
? Why is the EF in-memory provider a weak choice for integration tests?
+ It does not enforce relations and unique rules like a real database
- It is slower than a real database
- It cannot store objects
! Your test can pass while the real database would refuse.
? What do you do first with a reported bug?
+ Write a test that fails because of it
- Raise the coverage
- Remove the test that did not find it
! You then know that you understand the bug, and that your repair works.
```
