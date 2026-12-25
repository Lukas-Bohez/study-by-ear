# DNS, IP addresses, and ports
% How DNS, IP addresses, NAT, and ports find a server on the web
> You type a friendly name in your browser and a computer hundreds of kilometres away answers in twenty milliseconds. Three simple layers make that address book work.

## DNS: the phone book of the internet
Computers do not route packets by human names like `quizthespire.com`. They route by numerical IP addresses.

DNS, the Domain Name System, translates names into addresses. When your browser looks up a domain, it asks a recursive resolver, which walks down from the root servers to the `.com` servers and finally to the authoritative record for that domain—caching the answer along the way so the next lookup is instant.

Different record types carry different jobs. An A record points a name to an IPv4 address. A CNAME acts as an alias pointing one name to another. A TXT record holds plain text used to prove ownership or protect email from spoofing.

## Public versus private IP addresses
There are far more phones, laptops, and smart bulbs in the world than old four-number IPv4 addresses.

So your home router gets one public IP address facing the internet, and hands out private addresses like `192.168.1.42` to every device inside your house. Those private numbers only make sense inside your local room.

When your laptop loads a website, your router swaps your private address for its public one and remembers who asked, so the reply comes back to your laptop instead of your TV. That translation is called NAT.

## Ports: apartment numbers in the building
If the IP address is the street address of an apartment building, the port is the apartment number on the doorbell.

Port 80 is standard unencrypted HTTP. Port 443 is encrypted HTTPS. Port 22 is SSH. Your local Go server might listen on port 8080 inside the machine, invisible from the street, while port 443 answers the public internet.

## Is this true?
**Q.** Can multiple completely different domain names point to the exact same public IP address?

Yes. Every HTTP request carries a Host header naming which domain the visitor asked for, so one server on one IP can happily host dozens of sites.

**Q.** Does changing a DNS record update for every visitor on earth instantly?

No. Resolvers cache answers for a duration called the TTL, or time to live. Visitors only see the new address once their cached copy expires.

```quiz
? What is the main job of DNS on the internet?
+ Translating human-readable domain names into IP addresses
- Encrypting passwords inside a database
- Compressing JavaScript bundles
! Without DNS, you would have to memorise raw IP addresses for every site.
? Why can one server with a single public IP address host ten different websites?
+ The HTTP Host header tells the web server which domain the visitor requested
- Every website gets its own browser plugin
- DNS sends the HTML directly without contacting the server
! Virtual hosts and reverse proxies route traffic cleanly by hostname.
? What does a port number represent on a server?
+ The specific service or process listening on that machine
- The physical speed of the ethernet cable
- The country where the server is located
! Ports let SSH, HTTPS, and internal app servers coexist on the same host.
```
