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
Open the downloaded file on your phone.|ڈاؤن لوڈ ہوئی فائل فون پر کھولیں۔
If Android asks, allow your browser to install apps.|فون پوچھے تو براؤزر کو ایپ انسٹال کرنے کی اجازت دیں۔
Tap Install, then open Taurus.|Install دبائیں، پھر ٹورس کھولیں۔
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
Download the Android app.|اینڈرائیڈ ایپ ڈاؤن لوڈ کریں۔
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
open TradingView|TradingView کھولیں`.trim().split('\n').map((line) => line.split('|')));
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
[/^Last checked (.+?)\. New headlines.*$/, (_, t) => `آخری بار ${t} پر دیکھا گیا۔ نئی سرخیاں ہر گھنٹے میں چند بار آتی ہیں۔`]
  ];
  const time = (t) => t.replace(/(\d+)h/, '$1 گھنٹے').replace(/(\d+)m/, '$1 منٹ');
  const own = '[data-vip-view=admin],.admin-only,#vip-signal-form,.bubble,.thread,.headlines,.notice-card h3,.notice-card p,.post h3,.post p,.challenge h3,.note-title,#journal-list td,#account-label,script,style,textarea';
  const translate = (raw) => { const t = raw.trim().replace(/\s+/g, ' '); if (!t) return null; let found = Object.hasOwn(words, t) ? words[t] : null; if (!found) for (const [re, to] of patterns) if (re.test(t)) { found = t.replace(re, to); break; } return found === null ? null : raw.replace(raw.trim(), () => found); };
  const text = (n) => { const p = n.parentElement; if (!p || p.closest(own) && !p.closest('#journal-list button')) return; const to = translate(n.data); if (to !== null && to !== n.data) n.data = to; };
  const attrs = (el) => { if (el.closest('[data-vip-view=admin],.admin-only,#vip-signal-form')) return; for (const a of ['placeholder', 'aria-label']) { const v = el.getAttribute?.(a), to = v && translate(v); if (to && to !== v) el.setAttribute(a, to); } };
  function sweep(node) { if (node.nodeType === 3) { text(node); return; } if (node.nodeType !== 1) return; attrs(node); const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); while (w.nextNode()) w.currentNode.nodeType === 3 ? text(w.currentNode) : attrs(w.currentNode); }
  sweep(document.body);
  new MutationObserver((list) => { for (const m of list) m.type === 'characterData' ? text(m.target) : m.addedNodes.forEach(sweep); }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
