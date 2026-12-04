---
name: Host-header test transport
description: Why hostname-sensitive HTTP tests need node:http rather than native fetch in this environment.
---

Use `node:http` or another transport proven to transmit the requested Host when testing host-based routing or redirect behavior.

**Why:** In the workspace's Node 20.20.0 runtime, a direct experiment showed native `fetch` silently replacing an explicitly supplied Host with the URL's actual hostname. That can make hostname tests fail misleadingly, or let negative security tests pass without exercising their claimed input.

**How to apply:** For hostname-based integration tests, verify the Host received by the local server rather than assuming the fetch header was transmitted. Retain real HTTP requests; changing Express proxy trust or switching to forwarded headers is not a fix for the test transport.
