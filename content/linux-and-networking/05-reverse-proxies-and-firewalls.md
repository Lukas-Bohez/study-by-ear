# Reverse proxies, Nginx, and firewalls
% Nginx, Caddy, reverse proxies, UFW firewalls, and SSH keys
> Putting your app straight on the open internet is like putting your kitchen stove on the front lawn. A thin defensive front door makes self-hosting calm and safe.

## What a reverse proxy does
A reverse proxy—such as Nginx, Apache, or Caddy—sits at the front door of your server on ports 80 and 443.

Visitors talk only to the proxy. The proxy handles TLS certificates, redirects HTTP to HTTPS, compresses responses with gzip or brotli, caches static files, and forwards dynamic requests over localhost to your Go, Node, or Python apps listening on private ports like 8080 or 3000.

Because your application servers bind only to `127.0.0.1`, nobody from the outside internet can bypass the proxy to poke them directly.

```nginx
server {
    server_name quizthespire.com;
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
    }
}
```

One machine can host five different projects cleanly just by adding five server blocks that forward each domain or path to its own internal port.

## Closing every door you do not use
A firewall is a bouncer with a very short guest list. On Ubuntu and Debian, UFW makes the rule set plain English: deny all incoming traffic by default, allow outgoing traffic, and open only ports 80, 443, and SSH.

Every accidental test server you start on port 5000 stays safely invisible to bots scanning the internet around the clock.

## SSH keys instead of passwords
Any machine exposed to the internet gets hammered by automated bots guessing SSH passwords within minutes of booting.

Switching SSH to public-key authentication and turning off password login ends brute-force guessing immediately. Your private key never leaves your laptop, while the server keeps only the matching public key to verify you.

## Is this true?
**Q.** Should your database port—like Postgres 5432 or MySQL 3306—be open to the public internet?

Almost never. Bind the database to localhost or a private VPN network so only your server processes can talk to it.

**Q.** Does a reverse proxy replace authentication inside your web app?

No. The proxy secures transport and routing, while your application still checks who is signed in and what each user is allowed to change.

```quiz
? What is the main role of a reverse proxy like Nginx or Caddy in front of your apps?
+ Handling HTTPS, routing hostnames and paths, and forwarding traffic to local app ports
- Replacing your SQL database with flat files
- Compiling TypeScript inside the browser
! It gives every app on the box one clean, secure front door.
? What should the default incoming policy of a server firewall be?
+ Deny everything by default, then explicitly allow only required ports like 80, 443, and SSH
- Allow all ports and block bad IPs one by one later
- Block outgoing traffic so the server cannot install updates
! Default-deny keeps forgotten dev ports hidden from internet scanners.
? Why are SSH keys much safer than SSH passwords on a public server?
+ Keys cannot be guessed by brute-force bots and the private key never crosses the network
- SSH keys encrypt your entire hard drive automatically
- Passwords do not work over TCP
! Disabling password auth shuts down automated credential stuffing completely.
```
