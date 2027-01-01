"""Collect Trump and Fed headlines from publishers' own RSS feeds into news.json. Standard library only."""
import concurrent.futures as cf, datetime as dt, email.utils, html, json, pathlib, re, sys, urllib.request
import xml.etree.ElementTree as ET

FEEDS = {
    "CNBC": ["https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114", "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258", "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000113"],
    "BBC": ["https://feeds.bbci.co.uk/news/business/rss.xml", "https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml"],
    "The Guardian": ["https://www.theguardian.com/us-news/donaldtrump/rss", "https://www.theguardian.com/business/federal-reserve/rss", "https://www.theguardian.com/business/rss"],
    "Al Jazeera": ["https://www.aljazeera.com/xml/rss/all.xml"],
    "MarketWatch": ["https://feeds.content.dowjones.io/public/rss/mw_topstories", "https://feeds.content.dowjones.io/public/rss/mw_marketpulse"],
    "Fox Business": ["https://moxie.foxbusiness.com/google-publisher/economy.xml", "https://moxie.foxbusiness.com/google-publisher/politics.xml"],
    "Politico": ["https://rss.politico.com/economy.xml", "https://rss.politico.com/politics-news.xml"],
    "NPR": ["https://feeds.npr.org/1006/rss.xml", "https://feeds.npr.org/1014/rss.xml"],
    "White House": ["https://www.whitehouse.gov/news/feed/", "https://www.whitehouse.gov/presidential-actions/feed/"],
    "Federal Reserve": ["https://www.federalreserve.gov/feeds/press_monetary.xml", "https://www.federalreserve.gov/feeds/speeches.xml"],
}
POSTS = ["https://www.trumpstruth.org/feed", "https://trumpstruth.org/feed"]  # an independent public archive of his Truth Social posts
TRUMP = re.compile(r"\btrump\b", re.I)
MARKET = re.compile(r"tariff|\bfed\b|federal reserve|dollar|econom|trade|oil\b|china|sanction|inflation|interest rate|market|stocks?\b|gold\b|crypto|bitcoin|powell|tax|jobs|iran|russia|ukraine|venezuela|opec|treasury", re.I)
FED = re.compile(r"federal reserve|\bfed\b|\bfomc\b|interest rates?|rate (cut|hike)|powell|inflation", re.I)
NOW = dt.datetime.now(dt.timezone.utc)
clean = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", html.unescape(s or "")))).strip()


def when(text):
    try:
        t = email.utils.parsedate_to_datetime(text)
    except Exception:
        try: t = dt.datetime.fromisoformat(text.replace("Z", "+00:00"))
        except Exception: return None
    return t if t.tzinfo else t.replace(tzinfo=dt.timezone.utc)


def read(job):
    source, url = job
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; TaurusTradingWorld news reader)", "Accept": "application/rss+xml, application/xml, text/xml"})
        raw = urllib.request.urlopen(req, timeout=20).read(3_000_000)
        out = []
        for item in ET.fromstring(raw).iter("item"):
            title, link, at = clean(item.findtext("title")), (item.findtext("link") or "").strip(), when((item.findtext("pubDate") or item.findtext("{http://purl.org/dc/elements/1.1/}date") or "").strip())
            if title and at and link.startswith("https://") and dt.timedelta(minutes=-10) < NOW - at:
                out.append({"title": title[:220], "text": clean(item.findtext("description"))[:400], "url": link, "source": source, "at": int(at.timestamp() * 1000)})
        print(f"{len(out):4} {url}")
        return out
    except Exception as e:
        print(f"FAIL {url} {type(e).__name__} {str(e)[:90]}")
        return []


def pick(items, keep, days, limit=25):
    seen, out = set(), []
    for i in sorted(items, key=lambda i: -i["at"]):
        key = re.sub(r"\W+", "", i["title"].lower())[:60]
        if key in seen or i["url"] in seen or NOW.timestamp() * 1000 - i["at"] > days * 864e5 or not keep(i): continue
        seen |= {key, i["url"]}; out.append({k: i[k] for k in ("title", "url", "source", "at")})
        if len(out) == limit: break
    return out


with cf.ThreadPoolExecutor(8) as pool:
    items = [i for r in pool.map(read, [(s, u) for s, us in FEEDS.items() for u in us]) for i in r]
both = lambda i: f"{i['title']} {i['text']}"
trump = pick(items, lambda i: i["source"] == "White House" and MARKET.search(i["title"]) or TRUMP.search(i["title"]) and MARKET.search(both(i)), 4)
fed = pick(items, lambda i: i["source"] == "Federal Reserve" or FED.search(i["title"]), 10)
posts = []
for url in POSTS:
    found = read(("Truth Social", url))
    for i in found:
        words = i["text"] if len(i["text"]) > len(i["title"]) else i["title"]
        words = re.sub(r"\s*https?://\S+", "", words).strip()
        if len(re.sub(r"https?://\S+|\W", "", words)) > 15 and not re.match(r"\[?No Title|(Video|Image|Photo)s? post from", words, re.I): posts.append({**i, "title": words if len(words) <= 280 else words[:279].rsplit(" ", 1)[0] + "…"})
    if posts: break
posts = pick(posts, lambda i: True, 4, 15)
for i in posts[:4]: print("POST", i["title"][:120], i["url"])
print(len(trump), "trump,", len(fed), "fed")
if not trump and not fed: sys.exit("No headlines found; keeping the previous file.")
pathlib.Path(sys.argv[1]).write_text(json.dumps({"at": int(NOW.timestamp() * 1000), "trump": trump, "fed": fed, "posts": posts}, ensure_ascii=False, indent=1))
for i in trump[:6] + fed[:6]: print("-", i["source"], "|", i["title"])
