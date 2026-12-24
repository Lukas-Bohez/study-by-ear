# Web apps you can install
% Progressive web apps: offline, caching and installing
> A progressive web app is a website that can be installed, start without a connection and behave like an app. You learn which file does what, and what "offline" really promises.

## What progressive means
Progressive means that the app works for everyone, and gets better in browsers that can do more. In an old browser it is a normal website. In a modern one, it can be installed and opens without an address bar.

Three things make a PWA. HTTPS makes the connection safe. A manifest describes the app. A service worker sits between the page and the network.

## The manifest
```json
{
  "name": "Robot Desk",
  "short_name": "Robots",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#24553f",
  "background_color": "#ffffff",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-mask.png", "sizes": "512x512", "type": "image/png",
      "purpose": "maskable" }
  ]
}
```

The short name appears under the icon. The start address decides which page opens first. Display standalone removes the address bar. The maskable icon has extra room around the logo, so that a phone may cut it into a circle without losing anything.

## The service worker
A service worker is a script that runs apart from your page. It has no access to the document. It can catch every request of your site and decide where the answer comes from: the network, or a cache.

Its life has steps. It is installed, and usually fills a cache with the shell of the app. Then it waits, as long as an old version is still in use. Then it is activated and cleans up the old cache. That waiting step explains why you sometimes keep seeing the old version after a release.

## Which answer first?
- Cache first: fast, right for files whose name changes with every version, such as built scripts and fonts.
- Network first: fresh, with the cache as a safety net. Right for pages.
- Stale while revalidate: show the old answer at once, and fetch a new one for next time. Right for data that may be a little old.
- Network only: right for anything that must be correct now, such as a payment or a login.

## If you see this, it is
**`registerType: 'prompt'`{register type, prompt}?** Then a new version waits until the user agrees. With auto update, it takes over by itself.

**`navigateFallback`?** Then every address inside the app gets the same start page when there is no connection. The router then decides which view belongs to it.

**`beforeinstallprompt`?** That event says that the browser can offer installation. Not every browser has it. On an iPhone the user installs through the share menu.

**`import.meta.env.VITE_API_URL`{import meta env, Vite API URL}?** That is a setting that is filled in during the build. Everything that starts with Vite ends up in the public code, so it can never be a secret.

**`navigator.onLine`?** That says whether there is a network, not whether your server can be reached. False is reliable. True is only a hint.

## Is this true?
**Q.** We have a service worker, so the app works offline. True?

It depends on what you mean by "works". The shell opens. The data is only there if you stored it, and changes are only saved if you built a queue for them. Say exactly which part works, and show the user when there is no connection.

**Q.** It is safest to cache everything, including the API. True?

No. A technician who sees yesterday's status may make the wrong decision. And on a shared device, a cache can show data of the previous user. Decide for each kind of data how old it may be, and clear private data at logout.

**Q.** I changed the API address on the server and restarted the container. The app still calls the old address. Why?

Because the address was put into the scripts during the build. Restarting does not build again. Build a new image with the new value. A setting that must change without a new build has to be fetched when the app starts.

## Offline changes
Letting people work without a connection is more than caching. You store each change on the device, with its own unique id. When the connection returns, you send the changes in order. The server uses the id to recognise a change that arrives twice.

Then comes the hard part. What if somebody else changed the same robot in the meantime? You can let the last one win, refuse the change, or show both versions. There is no technical answer that is always right. It is a decision for the client.

## Where does the change go?
**Q.** The client wants another name and colour for the installed app. What do you change?

The name, short name and theme colour in the manifest, or in the plugin that generates it. The theme colour also stands in a meta element in the HTML. Build again and look at the manifest in the developer tools. An app that is already installed can keep the old name for a while.

**Q.** Users should get new versions without a question. What do you change, and what do you lose?

Choose auto update. You lose control over the moment. The page can reload while somebody is filling in a form. A middle road is to update by itself at a quiet moment, such as the next time the app starts.

**Q.** After a release, some users see a blank page. What is likely?

Their old start page asks for scripts that no longer exist on the server. Do not let the browser cache the start page for a long time. Keep the built files of the previous version for a while. And catch a failed import, so that the app can reload once.

```quiz
? What does a service worker add?
+ It can answer requests from a cache instead of the network
- It makes the page load over HTTPS
- It runs the Vue components in the background
! It sits between the page and the network and has no access to the document.
? Which strategy fits a login request?
+ Network only
- Cache first
- Stale while revalidate
! An old answer to a login is useless and unsafe.
? A secret key is stored in a variable that starts with `VITE_`. Is it safe?
+ No, it ends up in the public JavaScript
- Yes, if the file is not in Git
- Yes, if the site uses HTTPS
! Everything in the bundle can be read by every visitor.
? Why can the old version stay visible after a release?
+ The new service worker waits until the old one is no longer in use
- The manifest is cached forever
- Browsers update apps once a week
! The waiting step protects open pages from getting files of two versions.
```
