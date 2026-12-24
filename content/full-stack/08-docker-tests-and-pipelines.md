# Docker, tests and pipelines
% Docker, tests and CI pipelines explained
> "It works on my machine" is not a release. Containers make every machine the same, tests show that it works, and a pipeline does both on every change.

## Image and container
An image is a package with your app and everything it needs. A container is a running copy of an image. You can start ten containers from one image, just like you can open ten windows of one program.

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/main.js"]
```

This file has two stages. The first installs everything and builds the app. The second starts again with a clean image, and copies only the result. The compiler and the source code stay behind, so the final image is smaller and offers less to an attacker.

Look at the order in the first stage. The package files are copied before the source code. Docker keeps a layer as long as nothing before it changed. If you only edit a component, the packages do not have to be installed again.

## Compose
Compose starts several containers together: the database, the API and the web app. They share a network, and each service can be reached by its own name.

```yaml
services:
  api:
    build: ./api
    environment:
      MONGODB_URI: mongodb://mongo:27017/robots
    depends_on:
      mongo: { condition: service_healthy }
  mongo:
    image: mongo:8
    volumes: ["robot-data:/data/db"]
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
volumes:
  robot-data:
```

The API waits until the database is healthy, and not only started. The data is in a volume, so it survives when the container is removed.

## If you see this, it is
**`npm ci`{N P M, C I}?** That installs exactly the versions in the lock file, and stops if the lock file does not match. Use it in builds and pipelines.

**`8080:80`{8080, colon, 80} under ports?** The left number is the port on your computer. The right number is the port inside the container.

**`mongo` as host name instead of localhost?** That is the name of the service. Inside a container, localhost is the container itself.

**`USER node`?** Then the process does not run as administrator of the container.

**`needs: test`{needs, test} in a workflow?** Then a job waits for the job called test, and does not start if that one fails.

## Which test for what
A unit test checks one piece, without a database or a network. It is fast, so you can have hundreds. Use it for rules, such as the calculation of a price.

An integration test checks whether parts work together. You start the API with a real test database, and send a real query. It finds errors in the wiring: a missing guard, a wrong field name, an index that does not exist.

An end to end test uses the app like a person does, in a browser. It is the slowest, and the closest to reality. Keep it for the few routes that must never break, such as logging in and reporting a defect.

A good test has three parts. Arrange the situation, act once, and assert the result. Test behaviour that a user or a caller would notice, and not the private steps inside.

## The pipeline
A pipeline runs the same steps on every push: install, check the style, check the types, test, build. The cheapest check comes first, so you hear about a small mistake after seconds. Only when everything is green may the last step deploy.

Secrets, such as a password for the server, are kept in the protected settings of the platform. They never belong in the repository. A secret that was once pushed must be replaced, even if you removed it in the next commit. It is still in the history.

## Is this true?
**Q.** We have 95 percent coverage, so the app is well tested. True?

Not necessarily. Coverage says which lines ran, and not whether anyone looked at the result. A test without an assertion also raises the number. Use coverage to find parts that nobody tests.

**Q.** Docker compose down removed all my data. Is that possible?

Only if you added the option that removes volumes, or if there was no volume. Containers are temporary. Anything that must stay belongs in a volume, and also in a backup.

**Q.** A test fails now and then. We run it again until it is green. Is that fine?

No. After a while nobody believes a red test any more. Find the cause. It is often a fixed waiting time, shared data between tests, or an assumption about the order.

## Where does the change go?
**Q.** The client wants to know that a non-admin can never delete a robot. Which test do you write?

An integration test. Log in as a user without that permission, send the mutation, and expect an error. Then check in the database that the robot still exists. That second check matters. Also test that it does work for an administrator, or you might be testing something that is always broken.

**Q.** Add Redis to the project. What changes in Compose?

A new service with an image and a fixed version, and a health check. The API gets a variable with the address, in which the host is the name of the service, and it waits until Redis is healthy. You do not need to open a port to your computer if only the API uses it. And the code has to use it, because a container alone changes nothing.

**Q.** A build takes nine minutes. Where do you look first?

At the order in the Dockerfile. If all the source code is copied before the installation, every small change starts the installation again. Check the ignore file as well, so that your local packages and build output are not sent along. Then run jobs that do not depend on each other at the same time.

```quiz
? Why does a Dockerfile copy the package files before the rest?
+ Docker can reuse the installation layer when only the code changes
- npm cannot install when source code is present
- It makes the container start faster
! A layer is reused until something it depends on changes.
? The API in a container connects to `localhost:27017` and fails. Why?
+ Localhost is the container itself, not the database
- MongoDB does not accept containers
- Port 27017 is always blocked
! Services find each other by their name in Compose.
? What shows that a permission is really enforced?
+ An integration test that sends the mutation without the permission
- A unit test of the button
- A high coverage number
! The test goes through the guard, just like an attacker would.
? A password was committed and removed in the next commit. What now?
+ Replace the password, because it is still in the history
- Nothing, it is gone
- Make the repository private
! Anyone with an older copy can still read it.
```
