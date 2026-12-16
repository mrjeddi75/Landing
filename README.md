# جِدّی‌اَپس — صفحه‌ی فرود چهار اپ

صفحه‌ی فرودِ تک‌صفحه‌ای (مثل یک اپ‌استور کوچک) برای چهار پروژه‌ی فارسی:

| # | اپ | لینک | ریپو |
|---|----|------|------|
| ۰۱ | **ابزاردان** — ۱۰۰+ ابزار آنلاین | <https://mrjeddi75.github.io/Abzardan/> | [Abzardan](https://github.com/mrjeddi75/Abzardan) |
| ۰۲ | **هواچه** — آب‌وهوای ساده و روشن | <https://mrjeddi75.github.io/Havache/> | [Havache](https://github.com/mrjeddi75/Havache) |
| ۰۳ | **شب‌بازی** — هشت بازی دورهمی + آنلاین | <https://mrjeddi75.github.io/shabbazi/> | [shabbazi](https://github.com/mrjeddi75/shabbazi) |
| ۰۴ | **بازار امروز** — نرخ لحظه‌ای ارز، طلا و رمزارز | <https://mrjeddi75.github.io/zar-live/> | [zar-live](https://github.com/mrjeddi75/zar-live) |

## ویژگی‌ها

- **بدون بیلد و بدون وابستگی** — یک `index.html` + `assets/`؛ هرجای استاتیک (GitHub Pages، Cloudflare Pages، Netlify…) مستقیم کار می‌کند.
- **کاملاً خودبسنده** — فونت‌ها (وزیرمتن و Space Grotesk) و همه‌ی تصاویر محلی‌اند؛ هیچ درخواستی به CDN یا سرویس بیرونی زده نمی‌شود.
- **فارسی و راست‌چین** با تایپوگرافی تمیز و اعداد فارسی.
- **ریخت‌شناسی شیشه‌ای ظریف** — کارت‌های شیشه‌ای با حاشیه‌ی مویی، شاینِ دنبال‌کننده‌ی نشانگر و هاله‌ی رنگی مخصوص هر اپ.
- **حرکت محیطی** — شفق قطبی متحرک، شبکه‌ی نقطه‌چین، گرد‌وغبار ظریف و شناوری آرام آیکن‌ها.
- **ریزتعاملات** — تیلت سه‌بعدی کارت‌ها، موج کلیک، شمارنده‌های عددی، هاور آیکن‌ها و دکمه‌ها، اسکرول‌ریویل.
- **دسترس‌پذیر** — لینک پرش، فوکوس‌رینگ، `aria-label`ها، پشتیبانی کامل از `prefers-reduced-motion` و کارکرد بدون جاوااسکریپت.
- **واکنش‌گرا** از ۳۲۰ پیکسل تا نمایشگرهای بزرگ؛ قابل نصب به‌صورت PWA (manifest + آیکن).

## ساختار

```
index.html                  تمام محتوا و نشانه‌گذاری (بدون فریم‌ورک)
manifest.webmanifest        تعریف PWA
.nojekyll                   جلوگیری از اجرای Jekyll روی GitHub Pages
assets/
  css/style.css             همه‌ی استایل‌ها (توکن‌ها، کامپوننت‌ها، ریسپانسیو، reduced-motion)
  js/app.js                 ریزتعاملات: ریویل، تیلت، ریپل، شمارنده، پارالاکس
  fonts/                    وزیرمتن (عربی + لاتین) و Space Grotesk — با مجوز
  icons/                    آیکن‌های چهار اپ (webp/png)، فاوآیکن، آیکن PWA و og-cover
.github/workflows/pages.yml انتشار خودکار روی GitHub Pages با هر push به main
```

## اجرای محلی

```bash
python3 -m http.server 8000
# یا: npx serve .
```

سپس <http://localhost:8000> را باز کنید.

## انتشار روی GitHub Pages

1. کد را روی شاخه‌ی `main` push کنید.
2. در ریپو: **Settings → Pages → Source: GitHub Actions** (ورک‌فلو `pages.yml` خودش Pages را فعال می‌کند).
3. آدرس نهایی: <https://mrjeddi75.github.io/Landing/>

## ویرایش محتوا

همه‌ی متن‌ها مستقیم در `index.html` هستند. برای هر اپ یک `<article class="app" data-app="...">` وجود دارد:

- لینک اصلی: `href` دکمه‌ی `.btn--primary` و لینک کشیده‌ی `.app__stretch`
- لینک سورس: `href` دکمه‌ی `.btn--ghost`
- رنگ برند: متغیرهای `--a1` و `--a2` در `assets/css/style.css` (بخش `[data-app="..."]`)

## مجوزها

کد این صفحه آزاد است. فونت وزیرمتن و Space Grotesk هر دو با مجوز SIL Open Font License هستند (فایل‌های مجوز کنار فونت‌ها در `assets/fonts/`). آیکن‌های هر اپ متعلق به ریپوی خودش است.
