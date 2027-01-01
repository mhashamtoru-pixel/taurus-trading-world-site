# Taurus Trading World

Main address: https://taurustradingworld.github.io/, published from this `main` branch by the "Publish site" workflow in `taurustradingworld/taurustradingworld.github.io`, which runs on every push there. After pushing a change here, write its commit id to `published.txt` in that repository and push, and the site is live about a minute later. Running the workflow from its Actions tab does the same. Its twice-an-hour schedule is only a backup and had not fired by itself on 1 January 2027. The same files are also published by GitHub Pages at https://mhashamtoru-pixel.github.io/taurus-trading-world-site/ and by Cloudflare Pages at https://taurustradingworld.pages.dev/. The Android app opens the GitHub address: on 1 January 2027 the pages.dev address kept resetting the connection on a Pakistani line, while GitHub Pages did not. Sign-in and VIP data use Supabase, and row-level security decides who can read what.

- **Everyone:** charts, quotes, news, economic calendar, sessions, lot size calculator, trading basics, journal (kept on the visitor's device), app download.
- **VIP:** signals, attachments and performance. Given by an admin, or by approving a referral request.
- **Admin (VIP signals > Admin):** VIP requests, referral list, broker links, public updates, member access.

## Set up the referral features

Run the files in `supabase/migrations/` once each, in name order, in the Supabase SQL editor: `20270101` referrals, `20270102` signal columns, `20270103` messages, VIP announcements, videos and challenges. It only adds tables and functions. Then open the Admin tab and save your referral links.

A match with the referral list shows that the account is in your list, not that the member owns it. Question anything that looks odd.

## Files

`index.html` page, `site.css` look, `i18n.js` Urdu, `site.js` public tools, `journal.js` trade journal (kept on the visitor's device), `supabase-client.js` sign-in, VIP and admin, `taurus-trading.apk` Android app that opens this site. Site changes appear in the app without a new APK. Never upload the app signing key or a Supabase secret key here.

`scene.js` is the 3D home scene, bundled with three.js. `hero-wide.webp` and `hero-tall.webp` are still pictures of it for devices that cannot run it.

## AI chart analyzer

Members send a chart picture to the Supabase function `analyze-chart`, which checks VIP and the daily limit (5 a member, 200 for the site), then asks Google Gemini to describe it. It is on since 1 January 2027; `READY` in `analyzer.js` switches it off. It was set up with: run `supabase/migrations/20270104_chart_analyzer.sql`, create the function in Supabase > Edge Functions from `supabase/functions/analyze-chart/index.ts`, add the secret `GEMINI_API_KEY`, test it as the admin, then set `READY = true` in `analyzer.js`. On Google's free tier the pictures may be used to improve Google's products. The key belongs only in Supabase, never in this repository.

## Gold rate, game, poll and quiz

`gold.js` shows gold in rupees from xaus.com (free, commercial use allowed, link kept on the page); `gold-rate-pakistan.html` is the same rate as its own page for search engines. `daily.js` holds the chart game, the weekly poll, the quiz and the certificate. The player list and the poll need `supabase/migrations/20270105_daily_play.sql`; until it is run the game and quiz work without them. The 365 game charts are listed in `daily.js` and their answers in that SQL file, in the same order.

## Visitor counts

`bigtraders.js` shows how large speculators are positioned in gold futures on the home page, from the CFTC's weekly Commitments of Traders data (free, no key; legacy futures-only report, non-commercial longs and shorts, contract 088691).

## Support assistant

The message box shows fixed quick answers to everyone. The Supabase function `support-assistant` answers signed-in members first with Google Gemini, using only the facts written at the top of `supabase/functions/support-assistant/index.ts`, and passes the member to the team when it cannot help or when they press "Talk to the team". It stays quiet for 6 hours after a person from the team replies and 24 hours after passing someone on. Limits: 40 questions a day for a member, 400 for the site. It is on since 1 January 2027; `ASSISTANT_READY` in `supabase-client.js` switches it off. The admin can try it with a POST of `{"test": "question"}`, which saves nothing. It was set up with: run `supabase/migrations/20270107_support_ai.sql`, create the function (guests cannot use it), add the secret `GEMINI_API_KEY` (shared with the chart analyzer), test it with `localStorage.setItem('taurus-assistant-test', '1')`, then set `ASSISTANT_READY = true` in `supabase-client.js`. When VIP rules, brokers' terms or the app change, update the facts there and `READY_ANSWERS` too.

## Phone notifications

Saving an announcement, VIP post, signal, challenge, VIP request or message puts a row in `push_queue` (`supabase/migrations/20270108_push.sql`), and the Supabase function `push` sends it. Android app: through Firebase, secret `FIREBASE_SERVICE_ACCOUNT`. iPhone (site added to the home screen, `app.webmanifest`) and browsers: directly, with `sw.js`; the function makes its own key pair on the first run (`20270109_push_web.sql`). Never delete the row in `push_keys`, or every iPhone must turn notifications on again. When a new app is released, raise the number after TaurusApp/ in the app and `LATEST` in `push.js`, and older apps show a download message. The Android source is on the branch `app`; GitHub builds it unsigned to the branch `app-build` and it is signed elsewhere.

`visits.js` counts visits into Supabase (`supabase/migrations/20270106_visits.sql`) and shows them at the top of the Admin page: people, pages, country, device, where they came from, and signed-in members. No IP address is stored and the admin's own browser is left out.

## Backup

Admin > Backup downloads a ZIP: one CSV per table for Excel, `backup.json` with the exact data for restoring, and the signal attachments. It does not hold passwords; Supabase keeps those. The file has members' emails and account numbers, so never upload it here.

Fed decision days are listed in `site.js` (`FED`) and need a yearly update from federalreserve.gov. Trump and Fed headlines are collected by `tools/fetch_news.py` from publishers' RSS feeds. GitHub Actions runs it about three times an hour and stores the result on the `news-data` branch. If headlines stop, open the Actions tab and run "Headlines".
