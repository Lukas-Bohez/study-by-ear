# TCP, UDP, and HTTPS
% TCP vs UDP and how HTTPS and TLS protect traffic on the wire
> Every click you make gets chopped into tiny packets and thrown across dozens of routers. Two transport protocols decide whether those packets arrive in order or simply as fast as possible.

## TCP: registered mail
TCP, the Transmission Control Protocol, is built for reliability. Before sending real data, client and server perform a quick three-step handshake to agree on starting numbers.

Every chunk of data gets a sequence number and a receipt. If a packet gets lost over flaky Wi-Fi, the sender notices no receipt arrived and sends it again. If packets arrive out of order, TCP puts them back in sequence before your app ever sees them.

Web pages, file downloads, emails, and database queries rely on TCP because a single missing byte would corrupt the result.

## UDP: fast postcards
UDP, the User Datagram Protocol, skips handshakes, receipts, and retries. It throws a packet onto the wire and moves straight on.

That sounds reckless until you think about live voice calls, video streams, or fast multiplayer games. If a player's position packet from half a second ago went missing, waiting to resend it would freeze the game for stale news. Better to drop the old postcard and render the fresh one that just arrived.

## HTTPS and TLS: sealing the envelope
Plain HTTP over TCP is reliable, yet every router, Wi-Fi hotspot, and internet provider along the path can read or alter the text in plain sight.

HTTPS wraps HTTP inside TLS encryption. During the connection handshake, the server proves its identity with a signed certificate—usually issued free and automatically by Let's Encrypt—and both sides agree on a temporary shared key without ever sending that key in the clear.

From that moment on, anyone eavesdropping on café Wi-Fi sees only random noise, and nobody in the middle can inject ads or steal login cookies without breaking the cryptographic seal.

## Is this true?
**Q.** Does HTTPS hide which domain name you are visiting from your network provider?

No, not completely. The domain name is usually visible during DNS lookup and the TLS handshake, even though the exact pages, passwords, and data you send stay encrypted.

**Q.** Why does modern HTTP/3 run on top of UDP instead of TCP?

Because TCP stalls every parallel stream on a connection when a single packet drops. HTTP/3 builds its own smart reliability per stream on top of UDP so one lost packet only slows one file, not the whole page.

```quiz
? Why do web downloads and emails use TCP instead of raw UDP?
+ TCP guarantees packets arrive intact and in the right order, resending any that drop
- UDP cannot travel across routers
- TCP is always faster than UDP with zero overhead
! Reliability matters more than skipping a handshake when every byte counts.
? Which kind of application benefits most from UDP?
+ Real-time voice chat or fast multiplayer game state
- Downloading a zipped software installer
- Bank ledger transfers
! In live audio and games, fresh data beats waiting to resend outdated packets.
? What are the two main things TLS gives you in HTTPS?
+ Encryption in transit and cryptographic proof of the server's identity
- Free domain registration and unlimited bandwidth
- Protection against SQL injection inside your own code
! TLS secures the wire; you still need secure code on the server itself.
```
