# Deployment Guide

## Quick Deploy to Vercel (Recommended)

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

### Option 2: Vercel GitHub Integration

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel auto-detects Vite settings
6. Click "Deploy"

Your app will be live at: `https://your-project.vercel.app`

## Deploy to Netlify

### Option 1: Netlify CLI

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build the project
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Option 2: Netlify Drag & Drop

1. Build the project: `npm run build`
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `dist/` folder
4. Your site is live!

### Option 3: Netlify GitHub Integration

1. Push code to GitHub
2. Go to [app.netlify.com](https://app.netlify.com)
3. Click "New site from Git"
4. Connect GitHub repository
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy site"

## Deploy to GitHub Pages

1. **Update vite.config.ts**:

```typescript
export default defineConfig({
  base: '/your-repo-name/', // Add this line
  // ... rest of config
})
```

2. **Install gh-pages**:

```bash
npm install --save-dev gh-pages
```

3. **Add deploy script to package.json**:

```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

4. **Deploy**:

```bash
npm run deploy
```

5. **Enable GitHub Pages**:
   - Go to repository Settings → Pages
   - Source: `gh-pages` branch
   - Your site will be at: `https://username.github.io/repo-name/`

## Deploy to AWS Amplify

1. **Install Amplify CLI**:

```bash
npm install -g @aws-amplify/cli
amplify configure
```

2. **Initialize Amplify**:

```bash
amplify init
# Choose defaults for most options
```

3. **Add hosting**:

```bash
amplify add hosting
# Select: Hosting with Amplify Console
```

4. **Deploy**:

```bash
npm run build
amplify publish
```

## Deploy to Cloudflare Pages

1. **Build the project**:

```bash
npm run build
```

2. **Deploy via Cloudflare Dashboard**:
   - Go to [dash.cloudflare.com](https://dash.cloudflare.com)
   - Pages → Create a project
   - Connect Git repository
   - Build settings:
     - Framework preset: Vite
     - Build command: `npm run build`
     - Build output: `dist`

## Environment Variables

For production deployments, you may need to configure environment variables:

### Vercel
```bash
# Via CLI
vercel env add VITE_API_BASE_URL

# Or via dashboard: Settings → Environment Variables
```

### Netlify
```bash
# Via CLI
netlify env:set VITE_API_BASE_URL "https://api.example.com"

# Or via dashboard: Site settings → Environment variables
```

### GitHub Pages
Not supported directly. Hardcode values or use GitHub Actions with secrets.

## Custom Domain

### Vercel
1. Go to project Settings → Domains
2. Add your domain
3. Configure DNS records as instructed

### Netlify
1. Go to Domain settings
2. Add custom domain
3. Configure DNS or use Netlify DNS

## Performance Optimization

### Recommended Headers (Netlify example)

Create `public/_headers`:

```
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=()

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

### Recommended Redirects

Create `public/_redirects`:

```
/* /index.html 200
```

## Pre-Deployment Checklist

- [ ] Run `npm run build` locally and verify no errors
- [ ] Test production build with `npm run preview`
- [ ] Verify all routes work correctly
- [ ] Test on mobile devices (iOS Safari, Android Chrome)
- [ ] Verify mini-player persists across navigation
- [ ] Test video playback
- [ ] Check drag gestures are smooth
- [ ] Verify localStorage persistence
- [ ] Test error boundary (intentionally break something)
- [ ] Check loading states
- [ ] Run Lighthouse audit (target: 90+)
- [ ] Verify analytics/monitoring setup (if applicable)
- [ ] Check environment variables are set
- [ ] Review Security Headers
- [ ] Test cross-browser compatibility
- [ ] Verify meta tags for SEO/social sharing

## Post-Deployment Monitoring

### Recommended Tools

1. **Vercel Analytics** (free on Vercel)
   - Real User Monitoring
   - Web Vitals tracking

2. **Google Analytics**
   ```bash
   npm install react-ga4
   ```

3. **Sentry** (Error Tracking)
   ```bash
   npm install @sentry/react
   ```

4. **Lighthouse CI**
   - Automated performance monitoring
   - Run on every deploy

## Troubleshooting

### Build Fails on Deployment

1. Check Node version matches local: `"node": ">=18.0.0"` in package.json
2. Clear build cache (varies by platform)
3. Check for missing environment variables
4. Verify all dependencies are in `dependencies`, not `devDependencies`

### Routes Don't Work (404 on Refresh)

Add redirect rules for SPA:
- **Vercel**: Automatically handled
- **Netlify**: Add `public/_redirects` with `/* /index.html 200`
- **GitHub Pages**: Use hash router or add 404.html redirect

### Videos Don't Play

1. Check CORS headers for video sources
2. Verify YouTube embed URLs are correct
3. Test on different browsers/devices
4. Check console for errors

### Mini-Player State Lost

1. Verify localStorage is enabled
2. Check browser privacy settings
3. Test in incognito mode

## Rollback Procedure

### Vercel
```bash
vercel rollback
# Or via dashboard: Deployments → Previous deployment → Promote to Production
```

### Netlify
Via dashboard: Deploys → Previous deploy → Publish deploy

### GitHub Pages
```bash
git revert <commit-hash>
npm run deploy
```

## CI/CD Setup (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - run: npm run test # Add tests first
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

## Support

For deployment issues:
- Vercel: [vercel.com/docs](https://vercel.com/docs)
- Netlify: [docs.netlify.com](https://docs.netlify.com)
- GitHub Pages: [docs.github.com/pages](https://docs.github.com/pages)

---

**Recommended**: Vercel for best DX, automatic previews, and built-in analytics.
