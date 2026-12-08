# TAURUS TRADING WORLD — Public Static Site

This folder contains the public static site published with GitHub Pages. Member sign-in and private VIP content use the connected Supabase project; the page itself remains static and has no broker account connection.

- The market pulse and interactive charts use free TradingView widgets. Their available symbols and update timing depend on the provider and market; some feeds may be delayed or unavailable.
- Visitors must sign in with a confirmed email account before entering the site. New accounts can use regular tabs. Admins can grant or remove VIP access in the VIP Admin section.
- Admins publish shared VIP signals with images or documents and record signal outcomes. VIP members can view these posts, attachments, and the shared performance summary. Access is enforced by Supabase row-level security and private storage policies.
- Signal content is user-provided and should be educational. It is not verified or financial advice.
- The risk calculator is hypothetical.
- Journal notes are stored in the visitor's browser only.
- Journals and checklist state stay in the visitor's browser. Supabase stores account profiles and VIP posts/files.
- VIP performance shows estimated pips and USD P/L from each signal's entry, target, stop, and admin-recorded outcome. Its starting balance is 1,000 USDT; it is an illustrative tracker, not an account balance.
- The News tab opens Forex Factory's live calendar and news pages at their source. It does not copy or store Forex Factory's calendar data.

The widgets load from TradingView, so visitors need an internet connection and the provider must be reachable for quote and chart updates.

The Supabase schema and first-admin instructions are kept in the project folder's `supabase/` directory.

To publish, place the contents of this folder at the root of a public GitHub repository and enable Pages from the `main` branch and `/(root)` source.
