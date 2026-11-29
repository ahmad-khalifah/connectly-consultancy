# Setting up email delivery (Resend)

The enquiry system sends two emails per enquiry: a notification to the Connectly team and a
confirmation to the person who wrote in. Both go through [Resend](https://resend.com). The
free plan is enough for a site of this size; check Resend's current limits before launch.

## 1. Choose a sending domain

Resend recommends sending from a subdomain rather than the root domain, so email
authentication for the website never conflicts with your existing mailboxes. For example, if
the site is `connectly.example`, verify `mail.connectly.example` and send from
`hello@mail.connectly.example`.

## 2. Add the domain in Resend

Resend dashboard → Domains → Add domain → enter the subdomain → choose a region. Resend then
shows the exact DNS records to create. **Copy the records Resend shows you, not the examples
below**: values are generated per domain, and domains created after August 2026 may be given
CNAME records instead of the TXT and MX records listed here.

Typical records for a domain created before that change:

| Purpose | Type | Name (host) | Value |
| --- | --- | --- | --- |
| Bounce handling (SPF) | MX | `send.mail` | `feedback-smtp.<region>.amazonses.com`, priority 10 |
| SPF | TXT | `send.mail` | `v=spf1 include:amazonses.com ~all` |
| DKIM | TXT | `resend._domainkey.mail` | the long `p=...` key Resend shows |
| DMARC (recommended) | TXT | `_dmarc.mail` | `v=DMARC1; p=none;` (tighten later) |

Notes:

- Enter only the host part in the Name field (for example `send.mail`), not the full domain.
  Many DNS panels add the domain automatically, and adding it twice breaks verification.
- On Cloudflare, set the records to **DNS only** (grey cloud).
- A CNAME cannot share a name with any other record. If Resend gives you CNAMEs and your DNS
  panel rejects them, remove any older record on that name first.
- If the domain is registered with Truehost (as getconnectly.net is), add the records in the
  Truehost DNS zone, or in Cloudflare if the nameservers point there.

## 3. Verify

Click **Verify DNS records** in Resend. Verification often completes within minutes but can
take up to 72 hours.

## 4. Configure the site

```
RESEND_API_KEY=re_...            # Resend → API keys → create a "Sending access" key
EMAIL_FROM=Connectly <hello@mail.connectly.example>
EMAIL_TO=team@connectly.example  # comma-separate several inboxes
EMAIL_REPLY_TO=team@connectly.example
```

The API key is read on the server only. It is never sent to browsers and must not be
prefixed with `NEXT_PUBLIC_`.

## 5. Test

Submit the contact form. The admin dashboard shows "Team notified" and "Confirmation sent"
times for each enquiry; if either is missing, check the server logs for `resend:` errors.
