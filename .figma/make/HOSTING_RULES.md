# NetGains production hosting rules

Figma Make's documented static adapter contract does not expose repository
configuration for HTTP redirects, custom error status responses, or disabling
an SPA fallback. The production hosting owner must apply these rules at the
CDN, reverse proxy, or origin that serves `https://www.netgainstechnologies.com`.

## Required permanent redirects

Every rule must be a single-hop `301` or `308`.

| Source | Destination |
| --- | --- |
| `/blog` | `/blog/` |
| `/resource/blog` | `/blog/` |
| `/resource/blog/` | `/blog/` |
| `/Products.html` | `/solutions/` |
| `/dlp/` | `/service/data-loss-prevention/` |
| `/email-on-mobile-devices.html` | `/service/officeconnect/` |
| `/email-administration.html` | `/service/officeconnect/` |

Normalize every approved indexable route except `/` to its trailing-slash
form with one permanent redirect. Do not redirect `/SHOP`, `/invite`, `/panel`,
`/env~`, `/testimonials`, or `/partners`.

## Required missing-route behavior

1. Serve an existing file or directory index when it exists.
2. Do not rewrite an unknown request to `/index.html`.
3. Return HTTP `404` for every unknown path, including `/SHOP`, `/invite`,
   `/panel`, `/env~`, `/testimonials`, and `/partners`.
4. Return HTTP `404` for missing assets and preserve their expected content
   type; never return HTML with status 200 for a missing image.
5. If a branded error document is configured, preserve the `404` status and
   include `noindex, nofollow`.

## Nginx reference

```nginx
location = /blog { return 301 /blog/; }
location = /resource/blog { return 301 /blog/; }
location = /resource/blog/ { return 301 /blog/; }
location = /Products.html { return 301 /solutions/; }
location = /dlp/ { return 301 /service/data-loss-prevention/; }
location = /email-on-mobile-devices.html { return 301 /service/officeconnect/; }
location = /email-administration.html { return 301 /service/officeconnect/; }

location / {
  try_files $uri $uri/ =404;
}
```

Equivalent exact-match rules are required when the owner uses Cloudflare,
Apache, a load balancer, or another hosting provider.
