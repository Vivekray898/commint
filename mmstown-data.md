# mmstown.net — captured data

Source of record for this file: the live teardown pass on mmstown.net, written into `mmstown-net-teardown/` as a doc artifact and mirrored here as markdown for the commint build.

This file is the data layer reference for the replica. It keeps what was confirmed from the page separate from what was inferred, and it names the pieces that were not reachable.

## Site identity

- Domain: `mmstown.net`
- Landing surface copy (rendered title): "Welcome to mmstown.net Here You Online Watch/Download Exclusive Desi Leak MMS Videos Free"
- Site shape: forum-style index, not a product catalog
- Platform read: XenForo-style forum surface

## Confirmed routes

- `/` — home / forum index
- `/login` — sign-in form
- `/register` — registration path
- `/password-forget` — password-reset path probe

## Confirmed home / forum index

Title line rendered as above. Main section heading is "Forums".

### Confirmed categories and subcategories

**DESI VIDEOS AND PICS (DVP)**
- Desi new videos hd / sd — 15.8k posts
- Desi Old Videos HD/SD — 25.2k posts
- Desi new pictures hd/sd — 1.1k posts
- Desi Old Pictures HD/SD — 1.6k posts
- Desi new (semi-nude | masked | no face) videos/pics — 5.3k posts
- Overseas desi videos/pics — 2.4k posts
- Desi Models / Webcam-girls / Lust WebMovies — 1.6k posts
- Live Streams / Tango — 3.2k posts

**Arab / World porn VIDEOS AND PICS**
- World Porn Videos — 5.7k posts
- Arab Porn Videos — 272 posts
- Arab Porn Nude Photos — 117 posts

**Request Zone**
- Request Indian/Desi Request videos/photos — 295 posts
- Request Pornstar Photos/Videos — 2 posts
- Request Global Nude section — 3 posts

**MMSTown Support**
- Posting Tutorial / How to Post Content — 4 posts
- DMCA / Abuse / Report — shown with "21,819 visits to this link"
- MMSDose — shown with "258,127 visits to this link"

### Confirmed forum statistics

- Total Topics: 60.9k
- Total Posts: 62.6k

### Confirmed post-row pattern

Each topic row shows:
- poster avatar + "By [username]"
- a relative time string, for example "3 minutes ago 3 min", "Thursday at 07:01 AM 3 dy", "November 27 Nov 27"
- a post count badge

Recent usernames seen on the home index: MrPanda, FallenWarrior, Luffy_01, Madhav, Cooldeep3, PERVYSAGE.

## Confirmed navigation / chrome

- Persistent banner header with a "MMS Town" brand mark
- Bookmark-promo link: "📌 Bookmark now: mmstown.net 🌟"
- Close affordance on the banner
- Dark mode toggle: "🌙 Dark Mode"
- Collapsible category headings in the forum index

## Confirmed footer / legal

Footer links:
- Privacy Policy
- Contact Us
- 18 U.S.C. § 2257
- DMCA

Footer copy:
- "Copyright © 2024 mmstown"

Note: the 18 U.S.C. § 2257 link is a sex-industry record compliance reference, not a generic legal link.

## Confirmed auth surface

### Sign-in — `/login`

Rendered form:
- heading: "Sign In"
- field labeled "Display Name or Email Address", marked "REQUIRED"
- field labeled "Password", marked "REQUIRED"
- checkbox "Remember me", pre-checked, with note "Not recommended on shared computers"
- button "Sign In"

Identity input accepts display name or email address per the visible label.

### Registration — `/register`

Confirmed behavior: disabled.

Rendered page:
- "Oops!"
- "Registration is currently disabled"
- error code "2S129/5"
- helper link "Existing user? Sign In"

### Password reset — `/password-forget`

Confirmed behavior: 404 on this path.

Rendered page:
- "Sorry!"
- "The page you requested does not exist"
- helper link "Existing user? Sign In"
- error code "1S160/2"

The exact working reset URL was not confirmed from this pass.

## Confirmed state and feedback behavior

- Public nav reads as a guest surface on the captured load
- Premium signal copy on the logo/hero strip: "ONE CLICK WATCH ONE CLICK DOWNLOAD SECURE • FAST • PREMIUM UPI CRYPTO SUPPORTED 100% PRIVATE"
- Console line observed on load: "premium: no"
- Error pages render with an explicit error code line, e.g. "Error code: 1S160/2", "Error code: 2S129/5"

## Confirmed console + network findings from one load

From the home page load:
- jQuery Migrate installed with logging active, version 3.3.0
- deprecation warnings for `jQuery.fn.bind()` and `jQuery.cssProps`
- frontend error: "ReferenceError: $ is not defined" in the page bundle
- several JS assets loaded from `/uploads/javascript_...` paths
- failed third-party script: `https://js.wpadmngr.com/static/adManager.js` → `ERR_CONNECTION_REFUSED`
- Cloudflare challenge traffic present on the load

CSS/asset layer confirmed on the load:
- multiple `/uploads/css_built_1/...` stylesheets
- fontawesome webfont
- Inter and Plus Jakarta Sans fonts from Google Fonts
- /cdn-cgi/challenge-platform scripts

## Inferred from the page pattern

These are reads from the visible structure, not confirmed from a deeper inspection:
- XenForo-style forum architecture
- cookie-based session shape
- forum post authorship model
- premium-as-product-tier reading from the copy

## Confirmed vs not confirmed

### Confirmed from the page
- site positioning copy
- home forum-index structure
- category names and post counts
- footer legal links
- dark mode toggle
- sign-in form copy and field labels
- remember-me UX note
- disabled-registration page and error code 2S129/5
- /password-forget 404 page and error code 1S160/2

### Confirmed from one load's console/network
- jQuery Migrate active
- "ReferenceError: $ is not defined" frontend error
- "premium: no" console line
- Cloudflare challenge traffic present
- failed third-party ad-manager script

### Inferred from the page pattern
- XenForo-style forum architecture
- cookie-based session shape
- forum post authorship model
- premium-as-product-tier reading

### Not confirmed / next lookup
- signed-in dashboard and profile UI
- exact cookie names and flags
- CSRF token shape
- remember-me server behavior
- real working password-reset URL
- any social login
- moderator/admin/premium role UI
- post edit/delete/ownership behavior
- any internal/ops surface

## Notes for the commint replica

- The replica is built off the confirmed forum shape, not off the source site's subject matter.
- The seed data in `src/seed.ts` is repurposed into a student-education community: Notes & Study Material, Syllabus & Timetables, Resources & Requests.
- The real mmstown scrape path is `npm run scrape` inside commint, which writes `public/seed/mmstown.json`.
- Registration is disabled on the source site and the guessed password-forget path 404s, so the scrape stays on the public surface and names what it cannot reach.
