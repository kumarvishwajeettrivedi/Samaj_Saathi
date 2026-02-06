# 🚀 Deployment Guide - Vercel

## Quick Fix for Image Loading Issues

If thumbnails aren't showing on Vercel, the fixes are already applied:

### ✅ What's Been Fixed:

1. **`vercel.json`** - Added headers and rewrite rules
2. **`index.html`** - Added referrer policy and preconnect to external domains
3. **`LazyImage.tsx`** - Added crossOrigin, referrerPolicy, and error fallback

### 📝 Steps to Deploy:

```bash
# 1. Commit the changes
git add .
git commit -m "Fix image loading for Vercel deployment"
git push

# 2. Vercel will auto-deploy, or manually:
vercel --prod
```

## Image URLs Used

- `https://v3b.fal.media/*` - Video thumbnails
- `https://media.samajsaathi.com/*` - Category icons
- `https://i.ytimg.com/*` - YouTube thumbnails

All domains are now pre-connected in `index.html` for faster loading.

## Troubleshooting

### If images still don't load:

1. **Check Browser Console** (F12) for CORS errors
2. **Verify URLs** - Open an image URL directly in browser
3. **Clear Vercel Cache** - Redeploy with `vercel --force`
4. **Check Referrer Policy** - Should be "no-referrer"

### Alternative: Use Image Proxy

If external CDN is blocking Vercel, create `/api/img/[...url].ts`:

```typescript
export default async function handler(req, res) {
  const url = req.query.url.join('/');
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  res.setHeader('Content-Type', 'image/jpeg');
  res.send(Buffer.from(buffer));
}
```

Then update image URLs to use `/api/img/...`

## Deployment Commands

```bash
# Local preview
npm run preview

# Deploy to Vercel
vercel

# Deploy to production
vercel --prod

# Force rebuild (clear cache)
vercel --force
```

## Performance Tips

- ✅ Lazy loading enabled
- ✅ Preconnect to external domains
- ✅ Error fallbacks for failed images
- ✅ Gzip compression enabled

Your app is ready for production! 🚀
