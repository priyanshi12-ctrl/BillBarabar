# BillBarabar

Split any bill, barabar. And settle up over UPI, with no login.

**Live:** https://billbarabar.vercel.app/
The tool itself is at https://billbarabar.vercel.app/app.html

## Problem

Splitting a shared bill is slow and error-prone: taxes, shared dishes, several payers and chasing repayments.

## Solution

Scan, speak or type a bill, choose who had what, and BillBarabar works out each share and who owes whom, with UPI payment links. Bills can be saved and repayments marked.

AI reads bill photos, with on-device OCR as a fallback.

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

## Look

- The mark is a folded receipt shaped like a B, with the equals sign as its two counters. It is one
  SVG path in `public/logo.svg` and `public/favicon.svg`; the app icons and `og-image.png` (1200x630)
  are rendered from the same geometry.
- Navy `#133E62` text and buttons on off-white `#F7F9FB`, links `#2B5F82`, accents `#4986A7` and
  `#6EACC9`, and a navy-tinted dark theme on `#0A1A26`.
- One typeface: Quicksand, from Google Fonts, with system fallbacks.
- No photographs anywhere, on the landing page or in the app. The example bill is drawn in HTML.

## Built with

Vanilla JS + Vite. Tesseract.js (OCR), Web Speech API (voice), upi + qrcode (QR). Original work.
