# BillBarabar

Split any bill, barabar. And settle up over UPI, with no login.

**Live:** https://billbarabar.vercel.app/
The tool itself is at https://billbarabar.vercel.app/app.html

## Problem

Splitting a shared bill is slow and error-prone: taxes, shared dishes, several payers and chasing repayments.

## Solution

Scan, speak or type a bill, choose who had what, and BillBarabar works out each share and who owes whom, with UPI payment links. Bills can be saved and repayments marked.

AI reads bill photos, with on-device OCR as a fallback.

## Pages

`index.html` is the landing page and `app.html` is the tool. `public/` holds the pages and files
that are copied to the site as they are: `privacy.html`, `terms.html`, `robots.txt` (points at the
sitemap), `sitemap.xml` (home, privacy, terms), the manifest and the icons.

## Run Locally

Requires Node 22+.

```bash
npm install
npm run dev
npm test
```

For AI scanning, set `VISION_API_KEY` in Vercel. `npm run dev` may not serve the scan API; use `vercel dev` for that.

## Limitations

- Check scanned lines before splitting.
- AI scanning sends the photo to an external service.
- Voice input may use the browser's online service.
- Payments are marked by hand, not verified, and data stays on your device.

## Built with

Vanilla JS + Vite. Tesseract.js (OCR), Web Speech API (voice), upi + qrcode (QR). Original work.
