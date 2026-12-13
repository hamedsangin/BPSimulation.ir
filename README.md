# ARCLIMA — BPSimulation.ir

Static, SEO-first multilingual website (`EN` / `فارسی` / `IT`) for **ARCLIMA (`bpsimulation.ir`)**, co-founded by **Hamed Sangin** and **Kiana Haghighatnejad Chobari**.

## Architecture

- **Zero runtime frameworks**: Semantic HTML5, Vanilla CSS, and Vanilla JS.
- **True static multilingual SEO**: Separate crawlable HTML files at `/` (English), `/fa/` (Persian RTL), and `/it/` (Italian) with bidirectional `hreflang`, canonical URLs, localized Open Graph previews, `sitemap.xml`, `robots.txt`, and Schema.org JSON-LD (`ProfessionalService`, `Person`, `SoftwareApplication`, `Dataset`, `FAQPage`).
- **Single source of truth**: Edit [`content/site-data.json`](content/site-data.json) and rebuild all pages in one command.

## Updating Brand Name, YouTube, or Art Page Links

1. Open `content/site-data.json`.
2. To rename the studio later, update `meta.brandLatin` and `meta.brandPersian`.
3. To activate your **YouTube channel** or **Art page**, paste the URL into `meta.contact.youtubeUrl` or `meta.contact.artPageUrl`.
4. Regenerate all static pages:

```bash
node scripts/build.mjs
```

5. Commit and push to `main` — GitHub Pages publishes automatically.

---

## راهنمای اتصال دامنه `bpsimulation.ir` در طلاهاست به GitHub Pages

1. در تنظیمات مخزن GitHub به مسیر **Settings → Pages** بروید:
   - بخش **Source** را روی `Deploy from a branch` و شاخه `main` (پوشه `/ (root)`) قرار دهید.
   - دامنه سفارشی `bpsimulation.ir` به‌صورت خودکار از فایل `CNAME` خوانده می‌شود.
2. در پنل **طلاهاست** (مدیریت دامنه `bpsimulation.ir` ← بخش DNS / رکوردهای دامنه):
   - چهار رکورد `A` برای دامنه اصلی (`@`) به آدرس‌های GitHub Pages اضافه کنید:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - یک رکورد `CNAME` برای `www` با مقدار `hamedsangin.github.io` اضافه کنید.
3. پس از انتشار DNS (معمولاً چند دقیقه تا چند ساعت)، در **Settings → Pages** گزینه **Enforce HTTPS** را فعال کنید.