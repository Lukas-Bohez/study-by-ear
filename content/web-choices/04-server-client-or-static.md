# Static, server-rendered, or single-page
% SSG vs SSR vs CSR: where should your HTML be built?
> Every web page ends up as HTML in a browser. The big architectural choice is when and where that HTML gets built: at build time, on each request, or inside the visitor's browser.

## Static site generation
With static site generation, or SSG, you build every HTML file once during deployment and put the finished files on a web server or CDN.

When someone visits your page, the server does zero computation. It simply hands over a ready-made file, like handing a printed brochure across a counter.

Static sites are absurdly fast, cheap to host, easy to cache, and hard to hack because there is no database query running on every page view. They fit blogs, portfolios, documentation, and audio course pages like this one.

## Server-side rendering
With server-side rendering, or SSR, the server builds the HTML fresh when a request arrives. Think of a kitchen cooking a plate to order because the guest asked for today's menu and their own account details.

Search engines see complete HTML immediately, the first screen paints quickly, and personalised data like a user's cart or dashboard is already baked in. The trade-off is that your server has to work on every uncached request.

## Client-side rendering and single-page apps
With client-side rendering, or CSR, the server sends a nearly empty HTML shell and a JavaScript bundle. The browser downloads the script, calls an API for JSON data, and builds the screen itself.

After the first load, switching screens feels instant because only data travels over the wire. This shines for rich, app-like tools behind a login: a Figma canvas, an email client, a fleet dashboard, or a 3D game.

The downside is a slower first paint on weak phones and extra care needed for search engine indexing and social preview cards.

## Hydration and islands
Modern meta-frameworks blend these worlds. The server sends real HTML first so the visitor sees content immediately, and then JavaScript attaches event listeners to make buttons alive. That wake-up step is called hydration.

An even lighter pattern is islands architecture: ninety percent of the page stays static zero-JavaScript HTML, and only small interactive islands—a search box, an audio player, a comment form—load JavaScript.

## If the teacher asks
**Q.** What is the difference between SSG and SSR?

SSG builds all HTML pages once at build time and serves pre-built files, which is ideal for content that changes only when you publish. SSR builds HTML on the server for each incoming request, which fits personalised or constantly changing data.

**Q.** What is hydration in modern web frameworks?

Hydration is the step where browser JavaScript takes HTML that was already rendered by the server and attaches event listeners and state to make it interactive, without throwing away and redrawing the whole page.

**Q.** When is a client-side single-page app still the right architecture?

For highly interactive applications where users stay in one session for a long time—such as dashboards, editors, or browser games—and where public search indexing of every internal screen is not the main goal.

```quiz
? Which rendering strategy does the least server work per visitor?
+ Static site generation
- Server-side rendering without a cache
- Running a headless browser per request
! Pre-built static files can be served straight from disk or a CDN.
? What happens during hydration?
+ Client JavaScript attaches interactivity to HTML already sent by the server
- The database compresses old log rows
- CSS stylesheets are converted into WebP images
! Visitors see content right away while scripts wake up the interactive parts.
? You are building a public recipe site that relies on Google search traffic and fast mobile loads. Which fits best?
+ Static or server-rendered HTML with small interactive islands
- A five-megabyte client-only bundle with a blank loading spinner
- Rendering every recipe inside a WebGL canvas
! Real HTML on the first response gives instant reading and reliable search indexing.
```
