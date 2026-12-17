

| اپ | لینک | ریپو |
|---|---|---|
| **ابزاردان** — بیش از ۱۰۰ ابزار آنلاین | <https://mrjeddi75.github.io/Abzardan/> | [Abzardan](https://github.com/mrjeddi75/Abzardan) |
| **هواچه** — پیش‌بینی آب‌وهوا | <https://mrjeddi75.github.io/Havache/> | [Havache](https://github.com/mrjeddi75/Havache) |
| **شب‌بازی** — بازی‌های دورهمی | <https://mrjeddi75.github.io/shabbazi/> | [shabbazi](https://github.com/mrjeddi75/shabbazi) |
| **بازار امروز** — نرخ بازارهای مالی | <https://mrjeddi75.github.io/zar-live/> | [zar-live](https://github.com/mrjeddi75/zar-live) |

## امکانات

- استاتیک و بدون بیلد؛ مناسب GitHub Pages.
- فارسی و راست‌چین، با فونت‌ها و تصاویر میزبانی‌شده در خود ریپو.
- واکنش‌گرا؛ چیدمان تک‌ستونه و دکمه‌های درشت‌تر در موبایل.
- قابل نصب به‌صورت PWA؛ شامل آیکن‌های استاندارد، maskable، فاوآیکن و آیکن Apple Touch.
- دسترس‌پذیر با فوکوس‌نمایان، لینک پرش و پشتیبانی از کاهش حرکت.

## ساختار

- `index.html` — صفحه و کارت‌های اپ
- `assets/css/style.css` — ظاهر و چیدمان واکنش‌گرا
- `assets/js/app.js` — تعاملات کارت‌ها
- `assets/icons/` — آیکن‌های اپ‌ها و آیکن‌های PWA
- `manifest.webmanifest` — تنظیمات نصب PWA
- `mikrotik-config/` — نمونه‌ی اولیه‌ی سازنده‌ی کانفیگ MikroTik (فاز اول)
- `.github/workflows/pages.yml` — انتشار روی GitHub Pages؛ ابزار در مسیر `/mikrotik-config/` قرار می‌گیرد

## اجرای محلی

```bash
python3 -m http.server 8000
```

سپس <http://localhost:8000> را باز کنید.

## انتشار

با push به `main`، GitHub Actions سایت را منتشر می‌کند. آدرس: <https://mrjeddi75.github.io/Landing/>.
