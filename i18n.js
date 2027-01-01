// English and Urdu. Text on the page is written in English; this file swaps it when Urdu is chosen.
// The admin forms and anything people write themselves stay as they are.
(() => {
  'use strict';
  let lang = 'en'; try { if (localStorage.getItem('taurus-lang') === 'ur') lang = 'ur'; } catch { /* English */ }
  const button = document.getElementById('lang-button');
  button.querySelector('span').textContent = lang === 'ur' ? 'English' : 'اردو';
  button.setAttribute('aria-label', lang === 'ur' ? 'Switch to English' : 'اردو میں دیکھیں');
  button.addEventListener('click', () => { try { localStorage.setItem('taurus-lang', lang === 'ur' ? 'en' : 'ur'); } catch { return; } location.reload(); });
  if (lang !== 'ur') return;
  const root = document.documentElement; root.lang = 'ur'; root.dir = 'rtl';
  const words = Object.fromEntries(`
Sign in to your market desk|اپنے اکاؤنٹ میں سائن اِن کریں
You only need an account for VIP. Create one with your email, confirm it from your inbox, then sign in.|اکاؤنٹ صرف VIP اور میسج کے لیے چاہیے۔ اپنے ای میل سے اکاؤنٹ بنائیں، ان باکس سے تصدیق کریں، پھر سائن اِن کریں۔
Email|ای میل
Password|پاس ورڈ
Sign in|سائن اِن
Sign out|سائن آؤٹ
Create account|اکاؤنٹ بنائیں
Reset password|پاس ورڈ بدلیں
Back to the site|سائٹ پر واپس
New password|نیا پاس ورڈ
Save new password|نیا پاس ورڈ محفوظ کریں
Taurus|ٹورس
Trading World|ٹریڈنگ ورلڈ
Home|ہوم
News|خبریں
Live news|تازہ خبریں
Calendar|کیلنڈر
Trump news|ٹرمپ کی خبریں
Fed watch|فیڈ واچ
Announcements|اعلانات
Signals|سگنل
Signal report|سگنل رپورٹ
Challenges|چیلنج
Learning videos|سیکھنے کی ویڈیوز
Charts|چارٹ
Live charts|لائیو چارٹ
Market quotes|مارکیٹ ریٹ
Calculator|کیلکولیٹر
Journal|جرنل
Join VIP|VIP بنیں
Support team|سپورٹ ٹیم
Get the app|ایپ لیں
Admin|ایڈمن
Menu|مینو
Trading is high risk. Nothing here is financial advice.|ٹریڈنگ میں بہت خطرہ ہے۔ یہاں کچھ بھی مالی مشورہ نہیں۔
Stay sharp.|ہوشیار رہیں۔
Trade your plan.|پلان پر چلیں۔
Live charts, market news and trading tools, free for everyone.|لائیو چارٹ، مارکیٹ کی خبریں اور ٹولز، سب کے لیے مفت۔
Open live charts|لائیو چارٹ کھولیں
Markets|مارکیٹ
Live prices over the last day|پچھلے ایک دن کے لائیو ریٹ
Market sessions|مارکیٹ سیشن
Trading desk|ٹریڈنگ ڈیسک
Signals, technicals and your own notes|سگنل، ٹیکنیکل اور آپ کے نوٹ
VIP signals come with a Taurus referral account|ٹورس کے ریفرل اکاؤنٹ کے ساتھ VIP سگنل
Open a trading account with a listed broker through our link, send us the account number, and we unlock VIP after checking it.|ہمارے لنک سے بروکر کا ٹریڈنگ اکاؤنٹ کھولیں اور اکاؤنٹ نمبر بھیجیں۔ ہم دیکھ کر VIP کھول دیں گے۔
See how to join VIP|VIP بننے کا طریقہ
Signals report|سگنل رپورٹ
Full report|پوری رپورٹ
Gold technicals|سونے کے ٹیکنیکل
Full chart|پورا چارٹ
Open journal|جرنل کھولیں
notes saved on this device|نوٹ اس ڈیوائس پر محفوظ ہیں
What moves the market|مارکیٹ کو کیا ہلاتا ہے
Important news, in your own time|اہم خبریں، آپ کے وقت کے مطابق
High-impact USD news|ڈالر کی بڑی خبریں
Full calendar|پورا کیلنڈر
All news|سب خبریں
Currency heat map|کرنسی ہیٹ میپ
All quotes|سب ریٹ
Session checklist|سیشن کی چیک لسٹ
Keep the routine simple and repeatable.|معمول سادہ رکھیں۔
Check the calendar|کیلنڈر دیکھیں
Mark key levels|اہم لیول لگائیں
Set a max risk limit|خطرے کی حد طے کریں
Write a post-session note|سیشن کے بعد نوٹ لکھیں
Reset|دوبارہ شروع
Taurus updates|ٹورس کی اپڈیٹس
Quotes|ریٹ
Currency cross rates|کرنسیوں کے باہمی ریٹ
VIP access required.|یہ حصہ VIP کے لیے ہے۔
VIP is included when you open a trading account through a Taurus referral link.|ٹورس کے ریفرل لنک سے اکاؤنٹ کھولنے پر VIP ملتا ہے۔
How to get VIP|VIP کیسے ملے گا
A challenge is high risk. Balances are entered by Taurus and past results do not promise future ones.|چیلنج میں بہت خطرہ ہے۔ بیلنس ٹورس خود درج کرتا ہے، اور پچھلے نتیجے آگے کی ضمانت نہیں۔
No VIP signals have been posted yet.|ابھی کوئی VIP سگنل نہیں آیا۔
Signal performance|سگنل کی کارکردگی
Illustrative tracker starting at 1,000 USDT. Admins mark a signal as Win (target), Loss (stop), or Breakeven to record the result. Pips use each signal’s own pip / point size. The estimated USDT balance adds USD P/L 1:1; actual conversion, fees, and slippage are excluded. This is not a wallet balance.|یہ سمجھانے کے لیے ایک اندازہ ہے۔ ایڈمن ہر سگنل کا نتیجہ جیت، ہار یا برابر درج کرتا ہے۔ فیس اور سلپج شامل نہیں۔ یہ کسی والٹ کا بیلنس نہیں۔
Starting balance|شروع کا بیلنس
Reviewed|نتیجہ آ چکا
Wins / reviewed|جیت کی شرح
Total realized pips*|کل پپس*
Estimated P/L|اندازاً نفع نقصان
Estimated balance|اندازاً بیلنس
*Pips use different market-specific point sizes, so compare them within the same instrument.|*ہر مارکیٹ کے پپ الگ ہوتے ہیں، اس لیے ایک ہی مارکیٹ کے آپس میں ملائیں۔
Signal results will appear here.|سگنل کے نتیجے یہاں آئیں گے۔
How it works|طریقہ
Open an account with a broker below, using the Taurus link or partner code.|نیچے دیے بروکر میں ٹورس کے لنک یا پارٹنر کوڈ سے اکاؤنٹ کھولیں۔
Create an account on this site and sign in.|اس سائٹ پر اکاؤنٹ بنا کر سائن اِن کریں۔
Send us your trading account number. We check it against our referral list, then unlock VIP.|اپنا ٹریڈنگ اکاؤنٹ نمبر بھیجیں۔ ہم اپنی ریفرل لسٹ سے ملا کر VIP کھول دیں گے۔
Loading brokers…|بروکر آ رہے ہیں…
Taurus may earn a commission from the broker when you trade through these links. Leveraged trading can lose all the money you deposit. Check that the broker is allowed to serve your country.|ان لنکس سے ٹریڈ کرنے پر ٹورس کو بروکر سے کمیشن مل سکتا ہے۔ لیوریج والی ٹریڈنگ میں آپ کی ساری رقم ڈوب سکتی ہے۔ دیکھ لیں کہ بروکر کو آپ کے ملک میں اجازت ہے۔
Send your account number|اپنا اکاؤنٹ نمبر بھیجیں
Sign in first, so we know which member to unlock.|پہلے سائن اِن کریں، تاکہ ہمیں پتہ ہو کس کا VIP کھولنا ہے۔
Sign in or create an account|سائن اِن کریں یا اکاؤنٹ بنائیں
Broker|بروکر
Trading account number|ٹریڈنگ اکاؤنٹ نمبر
This is your MT4 or MT5 login number. Never send us your trading password.|یہ آپ کا MT4 یا MT5 لاگ اِن نمبر ہے۔ ہمیں ٹریڈنگ پاس ورڈ کبھی نہ بھیجیں۔
Send for checking|چیک کے لیے بھیجیں
Lot size calculator|لاٹ سائز کیلکولیٹر
For accounts held in US dollars. Starting prices are placeholders, not live quotes.|ڈالر والے اکاؤنٹ کے لیے۔ شروع کی قیمتیں صرف نمونہ ہیں، لائیو ریٹ نہیں۔
Market|مارکیٹ
Account balance (USD)|اکاؤنٹ بیلنس (ڈالر)
Risk on this trade (%)|اس ٹریڈ پر خطرہ (%)
Contract size of 1 lot|1 لاٹ کا کنٹریکٹ سائز
Entry price|انٹری قیمت
Stop loss price|اسٹاپ لاس قیمت
Take profit price|ٹیک پرافٹ قیمت
Lot size|لاٹ سائز
Loss at stop|اسٹاپ پر نقصان
Profit at target|ٹارگٹ پر نفع
Reward for each 1 risked|ہر 1 کے خطرے پر نفع
Check the contract size in your broker's specification: cent and micro accounts use smaller contracts. Spread, commission, swap and slippage are not included.|کنٹریکٹ سائز اپنے بروکر سے دیکھ لیں، سینٹ اور مائیکرو اکاؤنٹ میں یہ چھوٹا ہوتا ہے۔ اسپریڈ، کمیشن، سواپ اور سلپج شامل نہیں۔
Trade journal|ٹریڈ جرنل
Entries are saved only in this browser on this device. They are not sent to the site.|نوٹ صرف اسی ڈیوائس کے براؤزر میں محفوظ ہوتے ہیں، سائٹ کو نہیں جاتے۔
Date|تاریخ
Symbol|سمبل
Setup / observation|سیٹ اپ یا مشاہدہ
Review note|نوٹ
Save note on this device|نوٹ محفوظ کریں
Headlines|سرخیاں
Forex|فاریکس
Commodities|کموڈٹیز
Crypto|کرپٹو
Indices|انڈیکس
Stocks|اسٹاک
More headlines:|مزید سرخیاں:
Forex Factory news|Forex Factory کی خبریں
News that can move the market|مارکیٹ ہلانے والی خبریں
Currency|کرنسی
All major currencies|سب بڑی کرنسیاں
Importance|اہمیت
High only|صرف بڑی خبریں
High and medium|بڑی اور درمیانی
Forecast, previous and actual figures come from TradingView. Second source:|اندازہ، پچھلا اور اصل نمبر TradingView سے آتے ہیں۔ دوسرا ذریعہ:
Forex Factory calendar|Forex Factory کیلنڈر
Which USD news matters most|ڈالر کی کون سی خبر زیادہ اہم ہے
High|زیادہ
Medium|درمیانی
Low|کم
rarely moves the market|مارکیٹ کم ہی ہلتی ہے
Red is big news, yellow is medium, light yellow is small|لال بڑی خبر، پیلا درمیانی، ہلکا پیلا چھوٹی خبر
prices often jump|قیمت اکثر تیزی سے ہلتی ہے
can move the market|مارکیٹ ہل سکتی ہے
His latest posts|ان کی تازہ پوسٹیں
From an independent archive of his Truth Social posts. Open the post to check it.|یہ ان کی Truth Social پوسٹوں کے ایک آزاد ریکارڈ سے ہیں۔ تصدیق کے لیے پوسٹ کھول کر دیکھیں۔
No recent headlines on this topic.|اس موضوع پر ابھی کوئی تازہ سرخی نہیں۔
Loading headlines…|سرخیاں آ رہی ہیں…
Read it at the source|اصل جگہ پر پڑھیں
His posts can move gold, the dollar and indices within minutes. Check the original before you act on a headline.|ان کی پوسٹ سے سونا، ڈالر اور انڈیکس منٹوں میں ہل سکتے ہیں۔ کسی سرخی پر ٹریڈ سے پہلے اصل پوسٹ دیکھ لیں۔
Posts on Truth Social|Truth Social کی پوسٹیں
White House news|وائٹ ہاؤس کی خبریں
Next rate decision|شرح سود کا اگلا فیصلہ
See rate odds on CME FedWatch|CME FedWatch پر امکانات دیکھیں
Decision days|فیصلے کے دن
From the|ماخذ:
Federal Reserve calendar|فیڈرل ریزرو کیلنڈر
. Dates are tentative until the meeting before.|۔ تاریخیں پچھلی میٹنگ تک پکی نہیں ہوتیں۔
Fed headlines|فیڈ کی سرخیاں
TTW Team|TTW ٹیم
Ask about VIP, your account, a signal or the app. Your conversation is private between you and the team.|VIP، اپنے اکاؤنٹ، سگنل یا ایپ کے بارے میں پوچھیں۔ بات چیت صرف آپ اور ٹیم کے درمیان رہتی ہے۔
Message the TTW Team|TTW ٹیم کو میسج کریں
Taurus for Android|اینڈرائیڈ کے لیے ٹورس
The same charts, news, tools and VIP area, one tap from your home screen. Needs Android 7.0 or newer.|یہی چارٹ، خبریں، ٹولز اور VIP، آپ کے فون پر۔ اینڈرائیڈ 7.0 یا نیا چاہیے۔
Download the app|ایپ ڈاؤن لوڈ کریں
If Android asks, allow your browser to install apps.|فون پوچھے تو براؤزر کو ایپ انسٹال کرنے کی اجازت دیں۔
Only install the app from this site.|ایپ صرف اسی سائٹ سے لیں۔
Live market charts|لائیو مارکیٹ چارٹ
Interactive chart and selected-symbol stats are supplied by TradingView. Chart refresh follows the provider feed.|چارٹ TradingView سے آتا ہے۔
Choose market|مارکیٹ چنیں
Charts provided by|چارٹ کا ماخذ:
Technical summary|ٹیکنیکل خلاصہ
An automatic reading of common indicators by TradingView. It is not advice from Taurus.|یہ TradingView کا خودکار حساب ہے، ٹورس کا مشورہ نہیں۔
About market data|مارکیٹ ڈیٹا کے بارے میں
This free hosted chart uses TradingView’s available data for each instrument. Exchange, instrument, and feed determine whether prices are real-time or delayed; some instruments may be unavailable. Check the provider’s displayed market status before relying on a quote.|قیمتیں TradingView سے آتی ہیں اور کچھ مارکیٹوں میں دیر سے آ سکتی ہیں۔ کسی ریٹ پر بھروسے سے پہلے چارٹ پر مارکیٹ کی حالت دیکھ لیں۔
Taurus Trading World is for information and education, not financial advice. Trading forex, gold and crypto with leverage is high risk and you can lose your whole deposit. Market data comes from TradingView and may be delayed.|ٹورس ٹریڈنگ ورلڈ معلومات اور سیکھنے کے لیے ہے، مالی مشورہ نہیں۔ لیوریج کے ساتھ فاریکس، سونا اور کرپٹو میں بہت خطرہ ہے اور آپ کی ساری رقم ڈوب سکتی ہے۔ ڈیٹا TradingView سے آتا ہے اور اس میں دیر ہو سکتی ہے۔
Back|واپس
Close|بند کریں
Send|بھیجیں
Write a message|میسج لکھیں
Live news.|تازہ خبریں۔
Headlines as they are published, and updates from Taurus.|خبریں آتے ہی، اور ٹورس کی اپڈیٹس۔
Economic calendar.|معاشی کیلنڈر۔
See the important news before it hits your trade.|اہم خبر پہلے سے جان لیں۔
Trump news.|ٹرمپ کی خبریں۔
Recent coverage of what he says and does on trade, the Fed and the economy.|تجارت، فیڈ اور معیشت پر ان کے بیانات اور فیصلوں کی تازہ خبریں۔
Fed watch.|فیڈ واچ۔
When the Federal Reserve decides on rates, and what is being reported.|فیڈ شرح سود کا فیصلہ کب کرے گا، اور کیا خبریں ہیں۔
Live charts.|لائیو چارٹ۔
Interactive charts and a technical summary.|چارٹ اور ٹیکنیکل خلاصہ۔
Market quotes.|مارکیٹ ریٹ۔
Prices and currency cross rates in one place.|ریٹ اور کرنسیوں کا موازنہ ایک جگہ۔
Lot size calculator.|لاٹ سائز کیلکولیٹر۔
Work out lot size, loss and reward before you place a trade.|ٹریڈ سے پہلے لاٹ، نقصان اور نفع کا حساب لگائیں۔
VIP announcements.|VIP اعلانات۔
Messages and live session links from Taurus.|ٹورس کے پیغام اور لائیو سیشن کے لنک۔
VIP signals.|VIP سگنل۔
Study ideas with entry, target and stop levels.|انٹری، ٹارگٹ اور اسٹاپ کے ساتھ آئیڈیاز۔
Signal report.|سگنل رپورٹ۔
Every recorded result, wins and losses.|ہر نتیجہ، جیت بھی اور ہار بھی۔
Challenges.|چیلنج۔
Follow an account from its starting balance to its target.|شروع کے بیلنس سے ٹارگٹ تک کا سفر دیکھیں۔
Learning videos.|سیکھنے کی ویڈیوز۔
Lessons for VIP members.|VIP ممبروں کے لیے سبق۔
Join VIP.|VIP بنیں۔
Open a trading account through a Taurus referral link and VIP is included.|ٹورس کے ریفرل لنک سے اکاؤنٹ کھولیں، VIP ساتھ ملے گا۔
Support team.|سپورٹ ٹیم۔
Send the TTW Team a message.|TTW ٹیم کو میسج کریں۔
Journal.|جرنل۔
Write down what you saw and how you decided.|جو دیکھا اور جو فیصلہ کیا، لکھ لیں۔
Taurus on your phone.|ٹورس آپ کے فون پر۔
For Android and iPhone.|اینڈرائیڈ اور آئی فون کے لیے۔
Sydney|سڈنی
Tokyo|ٹوکیو
London|لندن
New York|نیو یارک
Win rate|جیت کی شرح
Closed|بند
Open|کھلے
Results appear after the first signal closes.|پہلا سگنل بند ہونے کے بعد نتیجے آئیں گے۔
Your latest trade notes appear here.|آپ کے تازہ نوٹ یہاں آئیں گے۔
No notes saved on this device yet.|ابھی اس ڈیوائس پر کوئی نوٹ نہیں۔
Delete|ہٹائیں
Observation|مشاہدہ
Note|نوٹ
No announcements yet.|ابھی کوئی اعلان نہیں۔
Coming soon|جلد آ رہی ہے
Price action for beginners|پرائس ایکشن، شروع سے
Candles, market structure and managing risk, in 8 parts.|کینڈل، مارکیٹ کی ساخت اور خطرہ سنبھالنا، 8 حصوں میں۔
Liquidity and stop hunts|لیکویڈیٹی اور اسٹاپ ہنٹ
Why price hits your stop loss and then turns, and how to plan for it.|قیمت اسٹاپ لاس کو لگ کر واپس کیوں مڑتی ہے، اور اس کا پلان کیسے بنائیں۔
Order blocks|آرڈر بلاک
What an order block is, how to mark it and when it fails.|آرڈر بلاک کیا ہے، چارٹ پر کیسے لگائیں اور کب فیل ہوتا ہے۔
Fair value gap (FVG)|فیئر ویلیو گیپ (FVG)
How to mark the gap, and whether price always respects it.|گیپ کیسے لگائیں، اور کیا قیمت ہمیشہ وہاں سے مڑتی ہے۔
Fibonacci retracement|فبوناچی
Every level from 23.6 to 78.6, the golden zone and extensions.|23.6 سے 78.6 تک ہر لیول، گولڈن زون اور ایکسٹینشن۔
No challenge is running yet.|ابھی کوئی چیلنج نہیں چل رہا۔
Join on Zoom|Zoom پر آئیں
Open link|لنک کھولیں
Watch|دیکھیں
Live account record|لائیو اکاؤنٹ ریکارڈ
Balance updated|بیلنس اپڈیٹ ہوا
Sign in to message the TTW Team. Only you and the team can read it.|TTW ٹیم کو میسج کے لیے سائن اِن کریں۔ یہ صرف آپ اور ٹیم پڑھ سکتے ہیں۔
A new version of the app is ready.|ایپ کا نیا ورژن آ گیا ہے۔
It sends signals, messages and news to your phone. It installs over this one, and you stay signed in.|یہ سگنل، میسج اور خبروں کی اطلاع آپ کے فون پر بھیجتا ہے۔ یہ اسی ایپ کے اوپر انسٹال ہوگا، اور آپ کا لاگ اِن رہے گا۔
Download the new app|نئی ایپ ڈاؤن لوڈ کریں
Get signals, messages and news on this phone.|سگنل، میسج اور خبروں کی اطلاع اس فون پر پائیں۔
Turn on notifications|اطلاعیں چالو کریں
Turn off notifications|اطلاعیں بند کریں
Notifications are off on this device.|اس ڈیوائس پر اطلاعیں بند ہیں۔
Notifications are on. Sign in to get messages and VIP signals too.|اطلاعیں چالو ہیں۔ میسج اور VIP سگنل کے لیے سائن اِن بھی رہیں۔
One moment…|ایک لمحہ…
This iPhone cannot show notifications here. It needs iOS 16.4 or newer: Settings, General, Software Update.|اس آئی فون پر اطلاعیں نہیں آ سکتیں۔ iOS 16.4 یا اس سے نیا چاہیے: Settings، General، Software Update۔
To get notifications on iPhone, add Taurus to your home screen and open it from its icon. The steps are in Get the app.|آئی فون پر اطلاعوں کے لیے ٹورس کو ہوم اسکرین پر لگائیں اور اس کے آئیکن سے کھولیں۔ طریقہ "ایپ لیں" میں لکھا ہے۔
Notifications could not be turned on. Check your connection and try again.|اطلاعیں چالو نہیں ہو سکیں۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔
Notifications are blocked for Taurus. Allow them in the settings of your phone or browser.|ٹورس کی اطلاعیں بند کی ہوئی ہیں۔ فون یا براؤزر کی سیٹنگ میں اجازت دیں۔
Taurus for iPhone|آئی فون کے لیے ٹورس
Free, with no App Store. Taurus gets its own icon, opens in full screen and can send you notifications. Needs iOS 16.4 or newer.|مفت، App Store کے بغیر۔ ٹورس کا اپنا آئیکن بنتا ہے، پوری اسکرین پر کھلتا ہے اور اطلاعیں بھیج سکتا ہے۔ iOS 16.4 یا اس سے نیا چاہیے۔
Tap Download the app. Your phone may warn that this kind of file can be harmful. It says this for every app from outside the Play Store. Tap Download anyway.|ایپ ڈاؤن لوڈ کریں دبائیں۔ فون کہہ سکتا ہے کہ ایسی فائل نقصان دہ ہو سکتی ہے۔ Play Store سے باہر کی ہر ایپ پر یہی لکھا آتا ہے۔ Download anyway دبائیں۔
When it has downloaded, tap Open. If you do not see it, open the Files app, then Downloads, and tap taurus-trading.apk.|ڈاؤن لوڈ ہو جائے تو Open دبائیں۔ نظر نہ آئے تو Files ایپ کھولیں، پھر Downloads، اور taurus-trading.apk دبائیں۔
If the phone says it is not allowed to install apps from here, tap Settings, turn on Allow from this source, then go back.|اگر فون کہے کہ یہاں سے ایپ انسٹال کرنے کی اجازت نہیں، تو Settings دبائیں، Allow from this source آن کریں، اور واپس آ جائیں۔
Tap Install. If you already have Taurus, tap Update. Do not delete the old app first, and you stay signed in.|Install دبائیں۔ ٹورس پہلے سے ہے تو Update دبائیں۔ پرانی ایپ پہلے نہ مٹائیں، آپ کا لاگ اِن رہے گا۔
Open Taurus. When it asks to send notifications, tap Allow.|ٹورس کھولیں۔ جب اطلاعیں بھیجنے کا پوچھے تو Allow دبائیں۔
Sign in with your email, so messages and VIP signals reach this phone too.|اپنی ای میل سے سائن اِن کریں، تاکہ میسج اور VIP سگنل بھی اس فون پر آئیں۔
Open the Safari browser and go to:|Safari براؤزر کھولیں اور یہ پتہ لکھیں:
Tap the Share button, a square with an arrow pointing up. On newer iPhones, tap the three dots first and then Share.|Share کا بٹن دبائیں، چوکور جس سے تیر اوپر نکل رہا ہے۔ نئے iPhone میں پہلے تین نقطے دبائیں، پھر Share۔
Scroll down the list and tap Add to Home Screen. If it is not there, tap More or Edit Actions at the end of the list.|فہرست میں نیچے جائیں اور Add to Home Screen دبائیں۔ نظر نہ آئے تو فہرست کے آخر میں More یا Edit Actions دبائیں۔
If you see Open as Web App, keep it on. Then tap Add at the top.|اگر Open as Web App لکھا آئے تو اسے آن رہنے دیں۔ پھر اوپر Add دبائیں۔
Close Safari. The Taurus icon is now on your home screen with your other apps. Open it from there.|Safari بند کر دیں۔ ٹورس کا آئیکن اب ہوم اسکرین پر باقی ایپوں کے ساتھ ہے۔ اسے وہیں سے کھولیں۔
Sign in once inside it, even if you were signed in on Safari. The two are separate.|اس کے اندر ایک بار سائن اِن کریں، چاہے Safari میں پہلے سے ہوں۔ دونوں الگ ہیں۔
At the top of Home, tap Turn on notifications, then Allow.|ہوم پر سب سے اوپر "اطلاعیں چالو کریں" دبائیں، پھر Allow۔
If something does not work|اگر کچھ نہ چلے
No notifications on Android?|اینڈرائیڈ پر اطلاع نہیں آ رہی؟
No notifications on iPhone?|آئی فون پر اطلاع نہیں آ رہی؟
The file does not open on iPhone?|فائل آئی فون پر نہیں کھل رہی؟
Which notifications will I get?|کون سی اطلاعیں آئیں گی؟
Open your phone's Settings, then Apps, then Taurus Trading, then Notifications, and turn them on. In Battery, choose Unrestricted.|فون کی Settings کھولیں، پھر Apps، پھر Taurus Trading، پھر Notifications، اور آن کر دیں۔ Battery میں Unrestricted چنیں۔
They come only when Taurus is opened from its home screen icon, not in Safari. Then check Settings, Notifications, Taurus.|اطلاعیں تبھی آتی ہیں جب ٹورس کو Safari کے بجائے ہوم اسکرین کے آئیکن سے کھول کر چالو کیا ہو۔ پھر Settings، Notifications، Taurus میں بھی دیکھ لیں۔
The download file is only for Android. On an iPhone use the iPhone steps.|ڈاؤن لوڈ والی فائل صرف اینڈرائیڈ کے لیے ہے۔ آئی فون پر آئی فون والا طریقہ استعمال کریں۔
Everyone gets Taurus announcements. Signed-in members also get replies from the TTW Team and news about their VIP request. VIP members also get new signals, lessons and challenges.|ٹورس کے اعلان سب کو آتے ہیں۔ سائن اِن ممبروں کو TTW ٹیم کے جواب اور اپنی VIP درخواست کی خبر بھی آتی ہے۔ VIP ممبروں کو نئے سگنل، لیسن اور چیلنج بھی۔
Quick answers|فوری جواب
Automatic answer|خودکار جواب
AI assistant|AI مددگار
Writing an answer…|جواب لکھا جا رہا ہے…
Talk to the team|ٹیم سے بات کریں
I want to talk to the TTW Team.|مجھے TTW ٹیم سے بات کرنی ہے۔
The TTW Team has your conversation now. They will reply here.|آپ کی بات اب TTW ٹیم کے پاس ہے۔ وہ یہیں جواب دیں گے۔
The TTW Team has your message and will reply here.|آپ کا میسج TTW ٹیم کے پاس ہے، وہ یہیں جواب دیں گے۔
Google's AI answers first and can be wrong. Do not send passwords or private details.|پہلے Google کا AI جواب دیتا ہے اور غلط ہو سکتا ہے۔ پاس ورڈ یا ذاتی معلومات نہ بھیجیں۔
Ask about VIP, your account or the app. An AI assistant answers first, and the TTW Team takes over when it cannot help.|VIP، اپنے اکاؤنٹ یا ایپ کے بارے میں پوچھیں۔ پہلے AI مددگار جواب دیتا ہے، اور جہاں وہ مدد نہ کر سکے وہاں TTW ٹیم جواب دیتی ہے۔
How do I get VIP?|VIP کیسے ملے گا؟
Open a trading account with a listed broker through the Taurus link, create an account here, then send your trading account number on the Join VIP page. The team checks it and unlocks VIP.|Taurus کے لنک سے کسی درج بروکر پر ٹریڈنگ اکاؤنٹ کھولیں، یہاں اکاؤنٹ بنائیں، پھر "VIP بنیں" صفحے پر اپنا ٹریڈنگ اکاؤنٹ نمبر بھیجیں۔ ٹیم دیکھ کر VIP کھول دیتی ہے۔
My account is under another partner|میرا اکاؤنٹ کسی اور کے ریفرل میں ہے
With Exness you can ask to change partner and then open a new account. XM does not move an existing account. The steps are on the Join VIP page, under "Already have an Exness or XM account?"|Exness میں آپ پارٹنر بدلنے کی درخواست دے کر نیا اکاؤنٹ کھول سکتے ہیں۔ XM پرانا اکاؤنٹ منتقل نہیں کرتا۔ پورا طریقہ "VIP بنیں" صفحے پر "پہلے سے Exness یا XM اکاؤنٹ ہے؟" کے نیچے لکھا ہے۔
Already have an Exness or XM account?|پہلے سے Exness یا XM اکاؤنٹ ہے؟
If you opened it through someone else, it is under their referral, so we cannot see it. This is how to move.|اگر آپ نے وہ کسی اور کے ذریعے کھولا تھا تو وہ ان کے ریفرل میں ہے، اس لیے ہمیں نظر نہیں آتا۔ ہماری طرف آنے کا طریقہ یہ ہے۔
Sign in to your Exness Personal Area, open the support chat and type:|اپنے Exness Personal Area میں لاگ اِن کریں، سپورٹ چیٹ کھولیں اور لکھیں:
Open the form the chat gives you. Choose the reason that fits you, such as Trading signals, and paste our link as the new partner:|چیٹ جو فارم دے اسے کھولیں۔ جو وجہ آپ پر ٹھیک بیٹھے وہ چنیں، جیسے Trading signals، اور نئے پارٹنر کی جگہ ہمارا یہ لنک ڈالیں:
Copy link|لنک کاپی کریں
Copied|کاپی ہو گیا
Press and hold to copy|دبا کر رکھیں اور کاپی کریں
Send the form. Exness usually answers by email in about three working days. Exness decides, and it can say no.|فارم بھیج دیں۔ Exness عموماً تین کام کے دنوں میں ای میل سے جواب دیتا ہے۔ فیصلہ Exness کا ہے، اور وہ انکار بھی کر سکتا ہے۔
After it is approved, open a new trading account in the same Personal Area. Your old accounts stay with the old partner.|منظوری کے بعد اسی Personal Area میں نیا ٹریڈنگ اکاؤنٹ کھولیں۔ پرانے اکاؤنٹ پرانے پارٹنر کے پاس ہی رہتے ہیں۔
Send us the number of the new account below.|نئے اکاؤنٹ کا نمبر نیچے ہمیں بھیج دیں۔
You can move your balance to the new account with an internal transfer. If your old partner pays you cashback, it will not cover the new account. The names in the form can change.|آپ اپنی رقم internal transfer سے نئے اکاؤنٹ میں لا سکتے ہیں۔ اگر پرانا پارٹنر آپ کو کیش بیک دیتا ہے تو وہ نئے اکاؤنٹ پر نہیں ملے گا۔ فارم میں لکھے نام بدل بھی سکتے ہیں۔
XM does not move an existing trading account to another partner, and our XM link is for people who are new to XM. Please do not make a second XM profile to get around this. Message us first, or use Exness.|XM پرانے ٹریڈنگ اکاؤنٹ کو دوسرے پارٹنر کے پاس منتقل نہیں کرتا، اور ہمارا XM لنک صرف ان لوگوں کے لیے ہے جو XM پر نئے ہیں۔ اس کے لیے XM پر دوسری پروفائل نہ بنائیں۔ پہلے ہمیں میسج کریں، یا Exness استعمال کریں۔
Do I have to pay for VIP?|کیا VIP کے پیسے لگتے ہیں؟
Taurus asks for no VIP fee. VIP comes with a trading account opened through our link, and Taurus may earn a commission from the broker.|Taurus کوئی VIP فیس نہیں لیتا۔ VIP ہمارے لنک سے کھولے گئے ٹریڈنگ اکاؤنٹ کے ساتھ ملتا ہے، اور Taurus کو بروکر سے کمیشن مل سکتا ہے۔
When will my VIP be approved?|میرا VIP کب منظور ہوگا؟
The team checks each account number by hand, so there is no fixed time. Your status shows on the Join VIP page.|ٹیم ہر اکاؤنٹ نمبر خود دیکھتی ہے، اس لیے کوئی مقررہ وقت نہیں۔ آپ کی درخواست کا حال "VIP بنیں" صفحے پر دکھتا ہے۔
Is profit certain with signals?|کیا سگنل سے منافع پکا ہے؟
No. Signals can lose, and trading with leverage can lose your whole deposit. Every recorded result, wins and losses, is in the signal report.|نہیں۔ سگنل میں نقصان بھی ہو سکتا ہے، اور لیوریج والی ٹریڈنگ میں پوری رقم جا سکتی ہے۔ ہر درج نتیجہ، نفع اور نقصان، سگنل رپورٹ میں ہے۔
How do I install the app?|ایپ کیسے انسٹال کروں؟
Open "Get the app" in the menu, download the file, open it and press Install. It needs Android 7.0 or newer. Only install it from this site.|مینو میں "ایپ لیں" کھولیں، فائل ڈاؤن لوڈ کریں، اسے کھول کر Install دبائیں۔ Android 7.0 یا اس سے نیا چاہیے۔ ایپ صرف اسی سائٹ سے لیں۔
I forgot my password|پاس ورڈ بھول گیا ہوں
Press Sign in, type your email and press Reset password. We send you a link. Check your spam folder too.|سائن اِن دبائیں، اپنی ای میل لکھیں اور "پاس ورڈ بدلیں" دبائیں۔ ہم آپ کو لنک بھیجیں گے۔ سپیم فولڈر بھی دیکھ لیں۔
Ask about VIP, your account or a signal. Never send a trading password.|VIP، اپنے اکاؤنٹ یا سگنل کے بارے میں پوچھیں۔ ٹریڈنگ پاس ورڈ کبھی نہ بھیجیں۔
This part is not available yet.|یہ حصہ ابھی دستیاب نہیں۔
You are sending messages too quickly. Please wait a minute.|میسج بہت جلدی جا رہے ہیں۔ ایک منٹ رکیں۔
Account|اکاؤنٹ
Status|حالت
Pending|انتظار میں
Approved|منظور
Rejected|منظور نہیں ہوا
VIP is active on your account.|آپ کا VIP چل رہا ہے۔
Sent. VIP opens on your account as soon as it is confirmed.|بھیج دیا گیا۔ تصدیق ہوتے ہی VIP کھل جائے گا۔
That account number has already been sent. Contact Taurus if it is yours.|یہ اکاؤنٹ نمبر پہلے بھیجا جا چکا ہے۔ آپ کا ہے تو ٹورس سے رابطہ کریں۔
The referral link has not been added yet.|ریفرل لنک ابھی نہیں ڈالا گیا۔
Broker links are being added. Please check back soon.|بروکر کے لنک ڈالے جا رہے ہیں، تھوڑی دیر بعد دیکھیں۔
Signing in…|سائن اِن ہو رہا ہے…
Creating account…|اکاؤنٹ بن رہا ہے…
Invalid login credentials|ای میل یا پاس ورڈ غلط ہے
Email not confirmed|پہلے ای میل سے تصدیق کریں
Check your inbox and confirm your email, then return here to sign in.|ان باکس میں جا کر ای میل کی تصدیق کریں، پھر یہاں سائن اِن کریں۔
Enter your email and a password with at least 8 characters.|ای میل اور کم از کم 8 حروف کا پاس ورڈ لکھیں۔
Enter your email first, then choose Reset password.|پہلے ای میل لکھیں، پھر پاس ورڈ بدلیں دبائیں۔
If that account exists, a password reset email is on its way.|اکاؤنٹ موجود ہوا تو پاس ورڈ بدلنے کی ای میل آ رہی ہے۔
Enter an entry price and a different stop loss price.|انٹری اور اس سے الگ اسٹاپ لاس قیمت لکھیں۔
The smallest usual trade (0.01 lot) would risk more than your limit here.|سب سے چھوٹی ٹریڈ (0.01 لاٹ) بھی آپ کی حد سے زیادہ خطرہ لے گی۔
The take profit is on the same side as the stop loss. Check the prices.|ٹیک پرافٹ اور اسٹاپ لاس ایک ہی طرف ہیں۔ قیمتیں دیکھ لیں۔
Usual time|عام وقت
What it tells you|اس سے کیا پتہ چلتا ہے
Fed interest rate decision (FOMC)|فیڈ کا شرح سود کا فیصلہ (FOMC)
The cost of borrowing dollars. Moves every USD pair, gold and US indices.|ڈالر ادھار لینے کی قیمت۔ ہر ڈالر جوڑا، سونا اور امریکی انڈیکس ہلاتا ہے۔
Jobs report (Non-Farm Payrolls)|نوکریوں کی رپورٹ (NFP)
Jobs added last month and the unemployment rate. Usually on a Friday early in the month.|پچھلے مہینے کی نوکریاں اور بے روزگاری۔ عموماً مہینے کے شروع کے جمعے کو۔
Inflation (CPI)|مہنگائی (CPI)
Consumer prices. Shapes what the Fed is expected to do next.|عام چیزوں کی قیمتیں۔ اسی سے اندازہ ہوتا ہے کہ فیڈ آگے کیا کرے گا۔
Core PCE inflation|مہنگائی (Core PCE)
The inflation measure the Fed follows most closely.|مہنگائی کا وہ پیمانہ جسے فیڈ سب سے زیادہ دیکھتا ہے۔
GDP, first estimate|جی ڈی پی، پہلا اندازہ
How fast the US economy grew in the quarter.|سہ ماہی میں امریکی معیشت کتنی بڑھی۔
Retail sales|ریٹیل سیلز
How much shoppers are spending.|لوگ کتنا خرچ کر رہے ہیں۔
ISM manufacturing and services|ISM مینوفیکچرنگ اور سروسز
Business activity. Above 50 means growth.|کاروبار کی رفتار۔ 50 سے اوپر مطلب ترقی۔
Producer prices (PPI)|پروڈیوسر قیمتیں (PPI)
Prices charged by producers, an early sign of inflation.|کارخانوں کی قیمتیں، مہنگائی کا پہلا اشارہ۔
Weekly jobless claims|ہفتہ وار بے روزگاری کلیم
New unemployment claims, usually every Thursday.|بے روزگاری کی نئی درخواستیں، عموماً ہر جمعرات۔
Time|وقت
Country|ملک
Actual|اصل
Forecast|اندازہ
Previous|پچھلا
More bars beside the flag mean bigger news|جھنڈے کے ساتھ جتنی زیادہ لکیریں، اتنی بڑی خبر
The number just released|ابھی آنے والا نمبر
What the market expected|مارکیٹ کو جس کی توقع تھی
The last number|پچھلی بار کا نمبر
Notifications|اطلاعات
Nothing new right now.|ابھی کچھ نیا نہیں۔
For everyone|سب کے لیے
VIP members|VIP ممبروں کے لیے
Search|تلاش
Search the site|سائٹ میں تلاش کریں
Type a page or a market|صفحے یا مارکیٹ کا نام لکھیں
Nothing matches that.|کچھ نہیں ملا۔
Page|صفحہ
Live chart|لائیو چارٹ
This did not load. Check your connection and refresh, or|یہ نہیں کھلا۔ انٹرنیٹ دیکھ کر ریفریش کریں، یا
open TradingView|TradingView کھولیں
The site counts visits with a random number kept in your browser; your IP address is not stored. If you sign in, visits are linked to your account.|سائٹ آنے والوں کی گنتی آپ کے براؤزر میں رکھے ایک بے ترتیب نمبر سے کرتی ہے؛ آپ کا IP پتہ محفوظ نہیں ہوتا۔ سائن اِن کرنے پر آپ کے وزٹ آپ کے اکاؤنٹ سے جڑتے ہیں۔
Gold rate per tola|سونے کا ریٹ فی تولہ
Gold rate per tola.|سونے کا ریٹ فی تولہ۔
Today in Pakistan, in rupees, from the world price.|پاکستان میں آج کا ریٹ روپے میں، عالمی قیمت سے۔
Play and learn|کھیلیں اور سیکھیں
Daily chart game|روز کا چارٹ گیم
Daily chart game.|روز کا چارٹ گیم۔
Read an old gold chart and say what came next.|گولڈ کا پرانا چارٹ پڑھیں اور بتائیں آگے کیا ہوا۔
Big traders in gold|سونے میں بڑے ٹریڈر
Are large funds and speculators buying or selling? From the weekly US government report.|بڑے فنڈ اور بڑے سرمایہ کار سونا خرید رہے ہیں یا بیچ رہے ہیں؟ امریکی حکومت کی ہفتہ وار رپورٹ سے۔
Loading the report…|رپورٹ آ رہی ہے…
Buying|خریداری
Selling|فروخت
No change from the week before.|پچھلے ہفتے سے کوئی فرق نہیں۔
This shows which way they lean, not where price will go. They can be wrong, and it is not a signal.|یہ صرف ان کا جھکاؤ بتاتا ہے، قیمت کا رخ نہیں۔ وہ بھی غلط ہو سکتے ہیں، اور یہ سگنل نہیں ہے۔
Positions on|سودے بتاریخ
A new report usually comes every Friday.|نئی رپورٹ عموماً ہر جمعے کو آتی ہے۔
Source:|ذریعہ:
The report did not load. Check your connection and refresh.|رپورٹ نہیں کھلی۔ انٹرنیٹ دیکھیں اور صفحہ دوبارہ کھولیں۔
Weekly gold poll|ہفتے کا گولڈ پول
Weekly gold poll.|ہفتے کا گولڈ پول۔
Say where gold closes on Friday and see what others think.|بتائیں جمعے کو گولڈ کہاں بند ہوگا، اور دیکھیں باقی لوگ کیا کہتے ہیں۔
Quiz and certificate|کوئز اور سرٹیفکیٹ
Quiz and certificate.|کوئز اور سرٹیفکیٹ۔
Test what you know and take a certificate with your name.|اپنا علم آزمائیں اور اپنے نام کا سرٹیفکیٹ لیں۔
Gold in Pakistan|پاکستان میں سونا
24 karat, 1 tola|24 قیراط، 1 تولہ
See all rates|سب ریٹ دیکھیں
Today's chart game|آج کا چارٹ گیم
One old gold chart, date hidden. Did it go up or down? A new one every day.|گولڈ کا ایک پرانا چارٹ، تاریخ چھپی ہوئی۔ اوپر گیا یا نیچے؟ روز نیا چارٹ۔
Play today's chart|آج کا چارٹ کھیلیں
Up or down by Friday? See what other traders think and how last week ended.|جمعے تک اوپر یا نیچے؟ دیکھیں باقی ٹریڈر کیا کہتے ہیں اور پچھلا ہفتہ کیسا رہا۔
Open the poll|پول کھولیں
Gold rate in Pakistan|پاکستان میں سونے کا ریٹ
24 karat gold, 1 tola|24 قیراط سونا، 1 تولہ
Purity|خالص پن
1 tola|1 تولہ
10 grams|10 گرام
1 gram|1 گرام
24 karat|24 قیراط
22 karat|22 قیراط
21 karat|21 قیراط
18 karat|18 قیراط
Updated|تازہ ہوا
World price|عالمی قیمت
an ounce, and|فی اونس، اور
The rate did not load. Check your connection and refresh.|ریٹ نہیں کھلا۔ انٹرنیٹ دیکھ کر ریفریش کریں۔
Worked out from the world gold price and the dollar rate. Your local sarafa rate can be different because of demand, tax and dealer margin, so check it before you buy or sell. Prices:|یہ عالمی قیمت اور ڈالر کے ریٹ سے نکالا گیا ہے۔ آپ کے صرافہ بازار کا ریٹ مانگ، ٹیکس اور دکاندار کے منافع کی وجہ سے الگ ہو سکتا ہے، اس لیے خریدنے یا بیچنے سے پہلے وہاں پوچھ لیں۔ قیمتیں:
Jewellery calculator|زیور کا کیلکولیٹر
Weight|وزن
Unit|اکائی
Tola|تولہ
Masha|ماشہ
Gram|گرام
Making charges for 1 tola (Rs)|1 تولے کی بنوائی (روپے)
Your shop's 24 karat rate for 1 tola (optional)|آپ کی دکان کا 24 قیراط فی تولہ ریٹ (مرضی ہو تو)
Leave empty to use the rate above|خالی چھوڑیں تو سائٹ والا ریٹ لگے گا
Total|کل
Gold|سونا
making|بنوائی
Days in a row|لگاتار دن
Right answers|درست جواب
A real gold chart: 60 daily closing prices, with the date hidden.|گولڈ کا اصل چارٹ: 60 دن کی بند قیمتیں، تاریخ چھپی ہوئی۔
It went up|اوپر گیا
It went down|نیچے گیا
Loading the chart…|چارٹ کھل رہا ہے…
The chart did not load. Check your connection and refresh.|چارٹ نہیں کھلا۔ انٹرنیٹ دیکھ کر ریفریش کریں۔
This chart is not available. Try a practice chart.|یہ چارٹ دستیاب نہیں۔ مشق والا چارٹ آزمائیں۔
Where was gold 10 trading days later?|10 کاروباری دن بعد گولڈ کہاں تھا؟
Practice chart. This one does not count.|مشق کا چارٹ۔ یہ گنتی میں نہیں آتا۔
Right!|درست!
Not this time.|اس بار نہیں۔
Gold went up|گولڈ اوپر گیا
Gold went down|گولڈ نیچے گیا
The line ended on|یہ لکیر ختم ہوئی تھی
A new chart comes every day at midnight, Pakistan time.|نیا چارٹ روز رات 12 بجے آتا ہے، پاکستان کے وقت پر۔
Share on WhatsApp|WhatsApp پر بھیجیں
Try a practice chart|مشق کا چارٹ کھیلیں
Best players|بہترین کھلاڑی
Right answers in the last 30 days.|پچھلے 30 دن کے درست جواب۔
Create a free account to put your name here. Your email is never shown.|یہاں اپنا نام لانے کے لیے مفت اکاؤنٹ بنائیں۔ آپ کی ای میل کبھی نہیں دکھائی جاتی۔
Your name on the list|فہرست میں آپ کا نام
e.g. GoldRider|مثلاً GoldRider
Save name|نام محفوظ کریں
Name saved.|نام محفوظ ہو گیا۔
Somebody already uses that name.|یہ نام کسی اور نے لے لیا ہے۔
That name is kept for the Taurus team.|یہ نام ٹورس ٹیم کے لیے ہے۔
Use 3 to 20 letters or numbers.|3 سے 20 حروف یا نمبر لکھیں۔
The name was not saved. Try again.|نام محفوظ نہیں ہوا۔ دوبارہ کوشش کریں۔
Nobody is on the list yet. Be the first.|ابھی فہرست میں کوئی نہیں۔ پہلے آپ بنیں۔
What this teaches|اس سے کیا سیکھتے ہیں
Price does not owe you a direction. Even good readers are wrong often, which is why every trade needs a stop loss. The game is for practice, not a signal.|قیمت کسی کی مرضی سے نہیں چلتی۔ اچھے ٹریڈر بھی اکثر غلط ہوتے ہیں، اسی لیے ہر ٹریڈ میں اسٹاپ لاس ضروری ہے۔ یہ گیم مشق کے لیے ہے، سگنل نہیں۔
The poll is not open yet.|پول ابھی شروع نہیں ہوا۔
Where will gold close this week?|اس ہفتے گولڈ کہاں بند ہوگا؟
It will go up|اوپر جائے گا
It will go down|نیچے جائے گا
Voting is open until Monday night, Pakistan time.|ووٹنگ پیر کی رات تک کھلی ہے، پاکستان کے وقت پر۔
Voting is closed. It opens again on Saturday.|ووٹنگ بند ہے۔ ہفتے کے دن دوبارہ کھلے گی۔
No votes yet.|ابھی کوئی ووٹ نہیں۔
The last close before this week:|اس ہفتے سے پہلے آخری بند قیمت:
Above it at Friday’s close means up.|جمعے کو اس سے اوپر بند ہو تو مطلب اوپر۔
Last week|پچھلا ہفتہ
Gold closed up|گولڈ اوپر بند ہوا
Gold closed down|گولڈ نیچے بند ہوا
You were right.|آپ درست تھے۔
You were wrong this time.|اس بار آپ کا اندازہ غلط تھا۔
Vote saved. You can change it until Monday night.|ووٹ محفوظ ہو گیا۔ پیر کی رات تک بدل سکتے ہیں۔
Your vote was not saved. Try again.|ووٹ محفوظ نہیں ہوا۔ دوبارہ کوشش کریں۔
A poll shows what members think. It is not a signal: the crowd is often wrong. Voting needs a free account. Prices:|پول صرف ممبروں کی رائے دکھاتا ہے۔ یہ سگنل نہیں: اکثر لوگ غلط بھی ہوتے ہیں۔ ووٹ کے لیے مفت اکاؤنٹ چاہیے۔ قیمتیں:
Trading Basics quiz|ٹریڈنگ کی بنیاد کا کوئز
10 questions. Get 8 right and you can take a certificate with your name on it.|10 سوال۔ 8 درست ہوں تو اپنے نام کا سرٹیفکیٹ لے سکتے ہیں۔
Start the quiz|کوئز شروع کریں
Read the basics first|پہلے بنیاد پڑھیں
Next|اگلا
Your name|آپ کا نام
Make my certificate|میرا سرٹیفکیٹ بنائیں
Save the picture|تصویر محفوظ کریں
Share|شیئر کریں
Take the quiz again|کوئز دوبارہ دیں
Your certificate|آپ کا سرٹیفکیٹ
You passed. Write your name and take your certificate.|آپ پاس ہو گئے۔ اپنا نام لکھیں اور سرٹیفکیٹ لیں۔
You need 8 right answers. Read the basics again and try once more.|8 درست جواب چاہییں۔ بنیاد دوبارہ پڑھیں اور پھر کوشش کریں۔
Ready to test yourself?|خود کو آزمانے کے لیے تیار ہیں؟
Take the quiz and get a certificate with your name.|کوئز دیں اور اپنے نام کا سرٹیفکیٹ لیں۔
Gold rate per tola, chart game and weekly poll|سونے کا ریٹ فی تولہ، چارٹ گیم اور ہفتے کا پول
Trading basics, quiz and certificate|ٹریڈنگ کی بنیاد، کوئز اور سرٹیفکیٹ
EUR/USD moves from 1.1000 to 1.1010. How many pips is that?|EUR/USD 1.1000 سے 1.1010 پر گیا۔ یہ کتنے پپس ہیں؟
10 pips|10 پپس
1 pip|1 پپ
100 pips|100 پپس
In EUR/USD a pip is the fourth decimal.|EUR/USD میں پپ چوتھا ہندسہ ہوتا ہے۔
On a standard gold account, how much gold is 1 lot?|عام گولڈ اکاؤنٹ میں 1 لاٹ کتنا سونا ہے؟
100 ounces|100 اونس
1 ounce|1 اونس
1,000 ounces|1,000 اونس
1 lot of gold is 100 ounces on a standard account.|عام اکاؤنٹ میں گولڈ کا 1 لاٹ 100 اونس ہے۔
You hold 0.01 lot of gold and price moves 1 dollar. How much does your trade change?|آپ کے پاس گولڈ کا 0.01 لاٹ ہے اور قیمت 1 ڈالر ہلی۔ ٹریڈ میں کتنا فرق آیا؟
1 dollar|1 ڈالر
5 dollars|5 ڈالر
10 dollars|10 ڈالر
50 dollars|50 ڈالر
100 dollars|100 ڈالر
0.01 lot is 1 ounce, so 1 dollar a move.|0.01 لاٹ 1 اونس ہے، اس لیے 1 ڈالر۔
What does a stop loss do?|اسٹاپ لاس کیا کرتا ہے؟
Closes the trade when price goes the wrong way|قیمت الٹی جائے تو ٹریڈ بند کر دیتا ہے
Makes sure every trade wins|ہر ٹریڈ جتوا دیتا ہے
Opens a second trade|دوسری ٹریڈ کھول دیتا ہے
It limits how much one trade can lose.|یہ ایک ٹریڈ کے نقصان کو محدود کرتا ہے۔
What does leverage do?|لیوریج کیا کرتا ہے؟
Makes both profit and loss bigger|نفع اور نقصان دونوں بڑھاتا ہے
Makes only profit bigger|صرف نفع بڑھاتا ہے
Removes the risk|خطرہ ختم کر دیتا ہے
Loss grows just as fast as profit.|نقصان بھی نفع جتنی تیزی سے بڑھتا ہے۔
What is the spread?|اسپریڈ کیا ہے؟
The gap between the buying and selling price|خریدنے اور بیچنے کی قیمت کا فرق
The profit of the broker’s owner|بروکر کے مالک کا منافع
The size of a candle|کینڈل کا سائز
You pay it on every trade.|یہ ہر ٹریڈ پر لگتا ہے۔
A green candle closed where?|ہری کینڈل کہاں بند ہوئی؟
Above its opening price|کھلنے کی قیمت سے اوپر
Below its opening price|کھلنے کی قیمت سے نیچے
Exactly at its opening price|بالکل کھلنے کی قیمت پر
Green closed higher than it opened.|ہری کینڈل کھلنے سے اوپر بند ہوتی ہے۔
What do the thin lines of a candle show?|کینڈل کی پتلی لکیریں کیا دکھاتی ہیں؟
The highest and lowest prices|سب سے اونچی اور سب سے نیچی قیمت
The opening and closing prices|کھلنے اور بند ہونے کی قیمت
The number of traders|ٹریڈروں کی تعداد
The thick body is open to close; the lines are the extremes.|موٹا حصہ کھلنے سے بند ہونے تک ہے، لکیریں انتہا دکھاتی ہیں۔
You expect gold to fall. What do you do?|آپ کو لگتا ہے گولڈ گرے گا۔ آپ کیا کریں گے؟
Add more leverage|لیوریج بڑھائیں گے
You sell when you expect the price to fall.|قیمت گرنے کی امید ہو تو بیچتے ہیں۔
Your account is 500 dollars and you risk 1%. What is the most you lose on the trade?|اکاؤنٹ 500 ڈالر ہے اور خطرہ 1%۔ ٹریڈ پر زیادہ سے زیادہ کتنا نقصان؟
1% of 500 is 5.|500 کا 1% 5 ہے۔
What is swap?|سواپ کیا ہے؟
A charge or credit for keeping a trade overnight|رات بھر ٹریڈ رکھنے کا خرچ یا آمدنی
Changing your broker|بروکر بدلنا
Closing half a trade|آدھی ٹریڈ بند کرنا
Some brokers offer swap-free accounts.|کچھ بروکر بغیر سواپ والے اکاؤنٹ دیتے ہیں۔
Red news is coming in five minutes. What can happen to your stop loss?|پانچ منٹ میں لال خبر آنے والی ہے۔ آپ کے اسٹاپ لاس کے ساتھ کیا ہو سکتا ہے؟
Price can jump past it, so the loss can be bigger|قیمت اسے چھلانگ سکتی ہے، نقصان بڑھ سکتا ہے
It always closes at the exact price|ہمیشہ بالکل اسی قیمت پر بند ہوتا ہے
It is removed by the exchange|ایکسچینج اسے ہٹا دیتا ہے
Fast news can jump over the stop.|تیز خبر اسٹاپ کو چھلانگ سکتی ہے۔
What does XAU/USD show?|XAU/USD کیا دکھاتا ہے؟
The dollar price of one ounce of gold|ایک اونس سونے کی ڈالر میں قیمت
The price of gold in euros|سونے کی یورو میں قیمت
The price of one gram of gold|ایک گرام سونے کی قیمت
XAU is one ounce of gold.|XAU ایک اونس سونا ہے۔
What is the best moment to decide your stop loss?|اسٹاپ لاس کب طے کرنا بہتر ہے؟
Before you enter|انٹری سے پہلے
After the trade is losing|جب ٹریڈ نقصان میں جائے
You do not need one|اس کی ضرورت نہیں
Decide it first, and do not move it further away.|پہلے طے کریں، اور پیچھے نہ ہٹائیں۔
Disclaimer|تنبیہ
AI readings can be wrong. Follow them at your own risk. They are not financial advice.|AI غلط بھی ہو سکتا ہے۔ اس پر اپنی ذمہ داری پر چلیں۔ یہ مالی مشورہ نہیں۔
AI chart analyzer|AI چارٹ اینالائزر
AI chart analyzer.|AI چارٹ اینالائزر۔
Upload a chart and read what it shows, in easy words.|چارٹ ڈالیں اور آسان لفظوں میں پڑھیں کہ وہ کیا دکھا رہا ہے۔
Drop a chart screenshot here|چارٹ کا اسکرین شاٹ یہاں ڈالیں
or press to choose one, or paste it. PNG, JPEG or WebP.|یا دبا کر چنیں، یا پیسٹ کریں۔ PNG، JPEG یا WebP۔
Market (optional)|مارکیٹ (مرضی ہو تو)
Timeframe (optional)|ٹائم فریم (مرضی ہو تو)
Read from the chart|چارٹ سے پڑھ لے
Leave these empty if the chart shows them. Cut out your name, account number and balance first: the picture is sent to Google's AI to be read and is not kept by Taurus.|چارٹ پر لکھا ہو تو یہ خالی چھوڑ دیں۔ پہلے اپنا نام، اکاؤنٹ نمبر اور بیلنس کاٹ دیں: تصویر پڑھنے کے لیے Google کے AI کو جاتی ہے، ٹورس اسے محفوظ نہیں رکھتا۔
Analyze this chart|یہ چارٹ پڑھو
Reading the chart…|چارٹ پڑھا جا رہا ہے…
Your charts|آپ کے چارٹ
Your chart|آپ کا چارٹ
Nothing read yet. Your first chart shows here.|ابھی کوئی چارٹ نہیں پڑھا۔ پہلا چارٹ یہاں دکھے گا۔
AI readings can be wrong. They explain a chart; they are not signals or financial advice.|AI غلط بھی ہو سکتا ہے۔ یہ صرف چارٹ سمجھاتا ہے، یہ سگنل یا مالی مشورہ نہیں۔
What to watch:|کس چیز پر نظر رکھیں:
Not clear:|جو صاف نہیں:
Moving up|اوپر جا رہا ہے
Moving down|نیچے جا رہا ہے
Sideways|ایک حد میں
No clear trend|رجحان صاف نہیں
Choose a PNG, JPEG or WebP picture.|PNG، JPEG یا WebP تصویر چنیں۔
This picture could not be opened.|یہ تصویر نہیں کھلی۔
This does not look like a price chart. Try another screenshot.|یہ قیمت کا چارٹ نہیں لگتا۔ دوسرا اسکرین شاٹ آزمائیں۔
You have used today's 5 readings. They refill at midnight, Pakistan time.|آج کے 5 چارٹ پورے ہو گئے۔ پاکستان کے وقت رات 12 بجے دوبارہ ملیں گے۔
Today's readings for the whole site are used up. Try again tomorrow.|آج پوری سائٹ کی حد پوری ہو گئی۔ کل دوبارہ آزمائیں۔
The AI is busy. Wait a minute and try again.|AI مصروف ہے۔ ایک منٹ بعد دوبارہ آزمائیں۔
The chart could not be read this time. Try again.|اس بار چارٹ نہیں پڑھا جا سکا۔ دوبارہ آزمائیں۔
The analyzer is not ready yet.|اینالائزر ابھی تیار نہیں۔
Medium and low|درمیانی اور چھوٹی
two bars can move the market, one bar rarely does|دو لکیریں مارکیٹ ہلا سکتی ہیں، ایک لکیر کم ہی ہلاتی ہے
Red with three bars is big news. Yellow with two bars is medium, with one bar small.|تین لکیروں والی لال خبر بڑی ہے۔ دو لکیروں والی پیلی درمیانی ہے، اور ایک لکیر والی چھوٹی۔
Trading basics|ٹریڈنگ کی بنیاد
Trading basics.|ٹریڈنگ کی بنیاد۔
New to trading? Start here. Free for everyone.|نئے ہیں؟ یہاں سے شروع کریں۔ سب کے لیے مفت۔
See which days and which mistakes cost you money.|دیکھیں کن دنوں اور کن غلطیوں سے نقصان ہوتا ہے۔
trades saved on this device|ٹریڈز اس ڈیوائس پر محفوظ ہیں
Total result|کل نتیجہ
Winning trades|جیتی ہوئی ٹریڈز
Average win|اوسط جیت
Average loss|اوسط ہار
Previous month|پچھلا مہینہ
Next month|اگلا مہینہ
Green days made money, red days lost it. Press a day to see its trades.|ہرے دن نفع کے ہیں، لال دن نقصان کے۔ کسی دن کو دبائیں تو اس کی ٹریڈز دکھیں گی۔
Add a trade|ٹریڈ لکھیں
Direction|سمت
Not set|نہیں چنا
Buy|خرید
Sell|فروخت
Result|نتیجہ
Still open|ابھی کھلی ہے
Won|جیت
Lost|ہار
Break even|برابر
Amount (USD)|رقم (ڈالر)
Mistake|غلطی
None|کوئی نہیں
No stop loss|اسٹاپ لاس نہیں لگایا
Moved the stop loss|اسٹاپ لاس ہٹایا
Lot too big|لاٹ بہت بڑا
Traded into news|خبر کے وقت ٹریڈ
Entered too early|جلدی انٹری
Revenge trade|غصے میں ٹریڈ
No plan|پلان نہیں تھا
Closed too early|جلدی بند کی
Why you took it|ٹریڈ کیوں لی
e.g. order block on the 15 minute chart|مثلاً 15 منٹ کے چارٹ پر آرڈر بلاک
What you learned|کیا سیکھا
Save trade|ٹریڈ محفوظ کریں
What each mistake costs you|ہر غلطی کتنے کی پڑی
Choose a mistake when you save a trade, and its total cost shows here.|ٹریڈ محفوظ کرتے وقت غلطی چنیں، اس کا کل نقصان یہاں دکھے گا۔
Result by weekday|ہفتے کے دن کا نتیجہ
Save a few results to see your best and worst days.|چند نتیجے محفوظ کریں، اچھے اور برے دن یہاں دکھیں گے۔
Daily limit|روز کی حد
Most trades in one day|ایک دن میں زیادہ سے زیادہ ٹریڈز
Your score shows here after your first result.|پہلے نتیجے کے بعد آپ کا حساب یہاں دکھے گا۔
You are over your limit today. Stop here.|آج آپ اپنی حد سے آگے نکل گئے ہیں۔ یہیں رک جائیں۔
That was your last trade for today.|آج کی آخری ٹریڈ ہو گئی۔
Your trades|آپ کی ٹریڈز
Show all days|سب دن دکھائیں
No trades saved on this device yet.|ابھی اس ڈیوائس پر کوئی ٹریڈ محفوظ نہیں۔
Your journal is saved only in this browser on this device. Taurus cannot see it, and clearing the browser deletes it, so keep a copy.|آپ کا جرنل صرف اسی ڈیوائس کے اسی براؤزر میں محفوظ ہے۔ ٹورس اسے نہیں دیکھ سکتا۔ براؤزر صاف کرنے سے یہ مٹ جاتا ہے، اس لیے کاپی رکھیں۔
Save a copy for Excel|Excel کے لیے کاپی محفوظ کریں
Enter how much you won or lost.|لکھیں کتنا جیتا یا ہارا۔
Could not save in this browser.|اس براؤزر میں محفوظ نہیں ہو سکا۔
Trade saved on this device.|ٹریڈ اس ڈیوائس پر محفوظ ہو گئی۔
There is nothing to save yet.|ابھی محفوظ کرنے کو کچھ نہیں۔
What is free and what is VIP|مفت میں کیا ہے اور VIP میں کیا
Free|مفت
Yes|ہاں
Live charts and market quotes|لائیو چارٹ اور مارکیٹ ریٹ
News, calendar, Trump news and Fed watch|خبریں، کیلنڈر، ٹرمپ کی خبریں اور فیڈ واچ
Trade journal and lot size calculator|ٹریڈ جرنل اور لاٹ سائز کیلکولیٹر
Messages to the TTW Team|TTW ٹیم کو میسج
VIP signals with entry, stop loss and target|VIP سگنل، انٹری، اسٹاپ لاس اور ٹارگٹ کے ساتھ
Signal report with wins and losses|سگنل رپورٹ، جیت اور ہار دونوں
Announcements and live session links|اعلانات اور لائیو سیشن کے لنک
VIP has no monthly fee when you open a trading account through a Taurus link.|ٹورس کے لنک سے ٹریڈنگ اکاؤنٹ کھولنے پر VIP کی کوئی ماہانہ فیس نہیں۔
Next: the full lessons|اگلا قدم: مکمل اسباق
Price action, liquidity, order blocks, fair value gaps and Fibonacci are on video for VIP members.|پرائس ایکشن، لیکویڈیٹی، آرڈر بلاک، فیئر ویلیو گیپ اور فبوناچی کی ویڈیوز VIP ممبروں کے لیے ہیں۔
Open learning videos|سیکھنے کی ویڈیوز کھولیں
Open the lot size calculator|لاٹ سائز کیلکولیٹر کھولیں
Open the calendar|کیلنڈر کھولیں
What is forex?|فاریکس کیا ہے؟
What is a pip?|پپ کیا ہے؟
What is a lot?|لاٹ کیا ہے؟
How to read a candle|کینڈل کیسے پڑھیں
What is a stop loss?|اسٹاپ لاس کیا ہے؟
What is leverage?|لیوریج کیا ہے؟
Spread and swap|اسپریڈ اور سواپ
Before every trade|ہر ٹریڈ سے پہلے
Forex is swapping one currency for another. EUR/USD at 1.1000 means one euro costs 1.10 dollars. You buy when you expect the first one to rise, and sell when you expect it to fall. Gold works the same way: XAU/USD is the dollar price of one ounce of gold.|فاریکس کا مطلب ہے ایک کرنسی دے کر دوسری لینا۔ EUR/USD اگر 1.1000 ہو تو ایک یورو 1.10 ڈالر کا ہے۔ پہلی کرنسی اوپر جانے کی امید ہو تو خریدتے ہیں، نیچے جانے کی امید ہو تو بیچتے ہیں۔ گولڈ بھی ایسے ہی ہے: XAU/USD ایک اونس سونے کی ڈالر میں قیمت ہے۔
A pip is the small step prices are counted in. In EUR/USD it is the fourth decimal: from 1.1000 to 1.1010 is 10 pips. In gold most traders call 0.10 dollars one pip, so from 4000 to 4001 is 10 pips.|پپ وہ چھوٹا قدم ہے جس میں قیمت گنی جاتی ہے۔ EUR/USD میں یہ چوتھا ہندسہ ہے: 1.1000 سے 1.1010 تک 10 پپس۔ گولڈ میں زیادہ تر ٹریڈر 0.10 ڈالر کو ایک پپ کہتے ہیں، تو 4000 سے 4001 تک 10 پپس ہیں۔
Lot is the size of your trade. On a standard gold account 1 lot is 100 ounces, so a 1 dollar move is worth 100 dollars. With 0.01 lot the same move is worth 1 dollar. Start with the smallest size.|لاٹ آپ کی ٹریڈ کا سائز ہے۔ عام گولڈ اکاؤنٹ میں 1 لاٹ 100 اونس ہے، تو 1 ڈالر کی حرکت 100 ڈالر کی ہوتی ہے۔ 0.01 لاٹ میں وہی حرکت 1 ڈالر کی ہے۔ سب سے چھوٹے سائز سے شروع کریں۔
One candle shows one period of time. The thick body runs from the opening price to the closing price. The thin lines are the highest and lowest prices reached. Green closed higher than it opened, red closed lower.|ایک کینڈل ایک وقت کی کہانی ہے۔ موٹا حصہ کھلنے کی قیمت سے بند ہونے کی قیمت تک ہے۔ پتلی لکیریں سب سے اونچی اور سب سے نیچی قیمت ہیں۔ ہری کینڈل اوپر بند ہوئی، لال نیچے۔
A stop loss closes your trade for you when price goes the wrong way, so one trade cannot empty the account. Decide it before you enter and do not move it further away. In fast news the price can jump past it, so the loss can be a little bigger.|قیمت الٹی طرف جائے تو اسٹاپ لاس ٹریڈ خود بند کر دیتا ہے، تاکہ ایک ٹریڈ پورا اکاؤنٹ خالی نہ کرے۔ اسے انٹری سے پہلے طے کریں اور پیچھے نہ ہٹائیں۔ تیز خبر میں قیمت اسے چھلانگ کر نکل سکتی ہے، تو نقصان تھوڑا زیادہ ہو سکتا ہے۔
Leverage lets you open a trade bigger than your money. Profit grows, and loss grows just as fast. Many new traders lose their deposit this way. A common habit is to risk 1% or less of the account on one trade.|لیوریج سے آپ اپنے پیسے سے بڑی ٹریڈ کھول سکتے ہیں۔ نفع بڑھتا ہے، اور نقصان بھی اتنی ہی تیزی سے۔ بہت سے نئے ٹریڈر اسی سے اپنا ڈپازٹ کھو دیتے ہیں۔ عام عادت یہ ہے کہ ایک ٹریڈ پر اکاؤنٹ کا 1% یا اس سے کم خطرے میں ڈالیں۔
Spread is the gap between the buying and the selling price, and you pay it on every trade. Swap is a charge, or sometimes a credit, for keeping a trade open overnight. Some brokers offer swap-free accounts.|خریدنے اور بیچنے کی قیمت کے فرق کو اسپریڈ کہتے ہیں، اور یہ ہر ٹریڈ پر لگتا ہے۔ سواپ رات بھر ٹریڈ کھلی رکھنے کا خرچ ہے، کبھی کبھی کچھ ملتا بھی ہے۔ کچھ بروکر بغیر سواپ والے اکاؤنٹ دیتے ہیں۔
Check the calendar for red news. Mark your entry, stop loss and target. Work out the lot size. Then write the trade in your journal, win or lose.|کیلنڈر میں لال خبر دیکھیں۔ انٹری، اسٹاپ لاس اور ٹارگٹ طے کریں۔ لاٹ سائز نکالیں۔ پھر ٹریڈ جرنل میں لکھیں، چاہے جیت ہو یا ہار۔`.trim().split('\n').map((line) => line.split('|')));
  const city = (t) => t.replace(/Sydney|Tokyo|London|New York/g, (c) => words[c]).replace(/, /g, '، ').replace(/ and /g, ' اور ');
  const patterns = [
    [/^until (.+) (closes|opens)$/, (_, c, what) => `میں ${city(c)} ${what === 'closes' ? 'بند' : 'کھلے'} گا`],
    [/^(.+) (is|are) open now\.$/, (_, c) => `اس وقت ${city(c)} کھلا ہے۔`],
    [/^All sessions are closed\. (.+) opens in (.+)\.$/, (_, c, t) => `سب سیشن بند ہیں۔ ${city(c)} ${time(t)} میں کھلے گا۔`],
    [/^(Sydney|Tokyo|London|New York), holiday$/, (_, c) => `${city(c)}، چھٹی`],
    [/^Now (\d\d:\d\d)$/, (_, t) => `ابھی ${t}`],
    [/^(\d+) days$/, (_, n) => `${n} دن`], [/^(\d+h )?\d+m$/, (t) => time(t)],
    [/^(.+), your time$/, (_, t) => `${t}، آپ کا وقت`],
    [/^(\d+) of (\d+) complete$/, (_, a, b) => `${b} میں سے ${a} مکمل`],
    [/^(\d+) wins$/, (_, n) => `${n} جیت`], [/^(\d+) losses$/, (_, n) => `${n} ہار`], [/^(\d+) breakeven$/, (_, n) => `${n} برابر`],
    [/^Start (\$.+)$/, (_, n) => `شروع ${n}`], [/^Target (\$.+)$/, (_, n) => `ٹارگٹ ${n}`],
    [/^([+-][\d.]+%) since the start, (?:(\d+)% of the way|below the starting balance)(.*)$/, (_, c, d) => `شروع سے ${c}، ${d ? `${d}% راستہ طے` : 'شروع کے بیلنس سے نیچے'}`],
    [/^Partner code: (.+)$/, (_, c) => `پارٹنر کوڈ: ${c}`], [/^Open (?:a )?(.+) account$/, (_, b) => `${b} اکاؤنٹ کھولیں`],
    [/^Typical hours in your time \((.+?)\).*$/, (_, z) => `عام اوقات، آپ کے وقت (${z}) میں۔ ہفتہ، اتوار، 1 جنوری اور 25 دسمبر بند گنے گئے ہیں؛ باقی مقامی چھٹیاں شامل نہیں۔`],
    [/^Usual times, shown in your time \((.+?)\).*$/, (_, z) => `عام اوقات، آپ کے وقت (${z}) میں۔ امریکہ میں گھڑی بدلنے پر ایک گھنٹے کا فرق آتا ہے، اس لیے صحیح تاریخ اور وقت اوپر کیلنڈر میں دیکھیں۔`],
    [/^Stop distance (.+?) pips \(1 pip = (.+?)\)\. Lot size is rounded down to 0\.01 to stay within (.+)\.$/, (_, d, p, c) => `اسٹاپ کا فاصلہ ${d} پپس (1 پپ = ${p})۔ لاٹ سائز نیچے گول کیا گیا ہے تاکہ خطرہ ${c} سے نہ بڑھے۔`],
    [/^Notifications could not be turned on\. Check your connection and try again\. \((.*)\)$/, (_, w) => `اطلاعیں چالو نہیں ہو سکیں۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔ (${w})`],
    [/^Buying is (up|down) (\d+) points from the week before\.$/, (_, w, n) => `خریداری پچھلے ہفتے سے ${n} پوائنٹ ${w === 'up' ? 'بڑھی' : 'کم ہوئی'} ہے۔`],
    [/^Over the last year buying was between (\d+)% and (\d+)%\.$/, (_, a, b) => `پچھلے ایک سال میں خریداری ${a}% سے ${b}% کے درمیان رہی۔`],
    [/^Buying (\d+)%, selling (\d+)%$/, (_, a, b) => `خریداری ${a}%، فروخت ${b}%`],
    [/^(\d) of 5 left today$/, (_, n) => `آج 5 میں سے ${n} باقی`],
    [/^(\d+) votes$/, (_, n) => `${n} ووٹ`], [/^(\d+)% of voters were right\.$/, (_, n) => `${n}% لوگ درست تھے۔`], [/^of (\d+)$/, (_, n) => `/ ${n}`], [/^Question (\d+) of (\d+)$/, (_, a, b) => `سوال ${a} از ${b}`],
    [/^Rule kept on (\d+) of (\d+) trading days\.$/, (_, a, b) => `${b} میں سے ${a} دن آپ نے اپنی حد مانی۔`],
    [/^Last checked (.+?)\. New headlines.*$/, (_, t) => `آخری بار ${t} پر دیکھا گیا۔ نئی سرخیاں ہر گھنٹے میں چند بار آتی ہیں۔`]
  ];
  const time = (t) => t.replace(/(\d+)h/, '$1 گھنٹے').replace(/(\d+)m/, '$1 منٹ');
  const own = '.player,[data-vip-view=admin],.admin-only,#vip-signal-form,.bubble:not(.auto),.thread,.headlines,.notice-card h3,.notice-card p,.post h3,.post p,.challenge h3,.reading .ai,.note-title,#journal-list td,#account-label,script,style,textarea';
  const translate = (raw) => { const t = raw.trim().replace(/\s+/g, ' '); if (!t) return null; let found = Object.hasOwn(words, t) ? words[t] : null; if (!found) for (const [re, to] of patterns) if (re.test(t)) { found = t.replace(re, to); break; } return found === null ? null : raw.replace(raw.trim(), () => found); };
  const text = (n) => { const p = n.parentElement; if (!p || p.closest(own) && !p.closest('#journal-list button,#journal-list .mistake,#journal-list .empty')) return; const to = translate(n.data); if (to !== null && to !== n.data) n.data = to; };
  const attrs = (el) => { if (el.closest('[data-vip-view=admin],.admin-only,#vip-signal-form')) return; for (const a of ['placeholder', 'aria-label']) { const v = el.getAttribute?.(a), to = v && translate(v); if (to && to !== v) el.setAttribute(a, to); } };
  function sweep(node) { if (node.nodeType === 3) { text(node); return; } if (node.nodeType !== 1) return; attrs(node); const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); while (w.nextNode()) w.currentNode.nodeType === 3 ? text(w.currentNode) : attrs(w.currentNode); }
  sweep(document.body);
  new MutationObserver((list) => { for (const m of list) m.type === 'characterData' ? text(m.target) : m.addedNodes.forEach(sweep); }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
