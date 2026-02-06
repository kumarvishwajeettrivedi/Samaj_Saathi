# 🛠️ Command Reference

Quick reference for all available npm commands and useful development commands.

## 📦 Package Management

```bash
# Install all dependencies
npm install

# Install specific package
npm install <package-name>

# Install dev dependency
npm install -D <package-name>

# Update all packages
npm update

# Check for outdated packages
npm outdated

# Audit for vulnerabilities
npm audit
npm audit fix
```

## 🚀 Development

```bash
# Start development server (http://localhost:3000)
npm run dev

# Start dev server on different port
PORT=3001 npm run dev

# Start with specific host (for mobile testing)
npm run dev -- --host
```

## 🏗️ Build

```bash
# Build for production
npm run build

# Build with type checking
npm run build

# Preview production build locally
npm run preview

# Build and preview
npm run build && npm run preview
```

## 🧹 Code Quality

```bash
# Run ESLint
npm run lint

# Fix ESLint errors automatically
npm run lint -- --fix

# Type check without building
npx tsc --noEmit

# Format code (if prettier configured)
npx prettier --write src/
```

## 🧪 Testing (Setup Required)

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test -- --watch

# Run tests with coverage
npm run test -- --coverage

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e -- --ui
```

## 📊 Analysis

```bash
# Analyze bundle size
npm run build -- --mode production
npx vite-bundle-visualizer

# Check bundle size
du -sh dist/

# Detailed bundle analysis
npx source-map-explorer dist/assets/*.js
```

## 🔍 Debugging

```bash
# Run with debug logging
DEBUG=* npm run dev

# Check for unused dependencies
npx depcheck

# Check for duplicate dependencies
npm dedupe

# View dependency tree
npm ls

# View specific package version
npm ls <package-name>
```

## 🧼 Cleanup

```bash
# Remove node_modules
rm -rf node_modules

# Remove build output
rm -rf dist

# Remove all generated files
rm -rf node_modules dist

# Clean install (removes everything and reinstalls)
rm -rf node_modules package-lock.json && npm install
```

## 🚢 Deployment

### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod

# List deployments
vercel ls

# Rollback
vercel rollback
```

### Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Build locally
npm run build

# Deploy to preview
netlify deploy --dir=dist

# Deploy to production
netlify deploy --prod --dir=dist

# Open site
netlify open
```

### GitHub Pages

```bash
# Install gh-pages
npm i -D gh-pages

# Add deploy script to package.json:
# "deploy": "gh-pages -d dist"

# Build and deploy
npm run build
npm run deploy
```

## 🔧 Vite Specific

```bash
# Clear Vite cache
rm -rf node_modules/.vite

# Optimize dependencies
npm run dev -- --force

# Build with specific mode
npm run build -- --mode staging

# Preview with custom port
npm run preview -- --port 4173
```

## 🌐 Network Testing

```bash
# Find local IP address
# macOS/Linux:
ifconfig | grep "inet "

# Windows:
ipconfig

# Test on local network
npm run dev -- --host
# Then visit http://YOUR_IP:3000 from phone

# Use ngrok for remote testing
npm i -g ngrok
npm run dev
# In another terminal:
ngrok http 3000
```

## 📱 Mobile Testing

```bash
# Chrome Remote Debugging
# 1. Connect phone via USB
# 2. Open chrome://inspect in Chrome
# 3. Enable USB debugging on phone
# 4. Visit your local IP:3000

# iOS Safari Debugging
# 1. Connect iPhone via USB
# 2. Enable Web Inspector on iPhone
# 3. Safari > Develop > [Your iPhone] > localhost
```

## 🔒 Security

```bash
# Check for security vulnerabilities
npm audit

# Fix vulnerabilities automatically
npm audit fix

# Force fix (may break things)
npm audit fix --force

# View vulnerability details
npm audit --json
```

## 📦 Git Commands

```bash
# Initialize git (if not done)
git init

# Add all files
git add .

# Commit changes
git commit -m "Your message"

# Create new branch
git checkout -b feature-name

# Push to GitHub
git remote add origin <your-repo-url>
git push -u origin main

# Pull latest changes
git pull origin main
```

## 🎯 Performance Testing

```bash
# Run Lighthouse
npx lighthouse http://localhost:3000 --view

# Run Lighthouse CI
npm i -g @lhci/cli
lhci autorun

# Measure build time
time npm run build

# Profile React app
# Add ?profiling=true to URL in dev mode
# Open React DevTools Profiler
```

## 🔄 Update Scripts

```bash
# Update all packages to latest
npx npm-check-updates -u
npm install

# Update specific package
npm install <package-name>@latest

# Update React
npm install react@latest react-dom@latest

# Update TypeScript
npm install -D typescript@latest
```

## 📝 Documentation

```bash
# Generate TypeDoc documentation (if configured)
npx typedoc

# Generate component documentation (if Storybook)
npm run storybook
```

## 🆘 Troubleshooting Commands

```bash
# Port already in use - kill process
# macOS/Linux:
lsof -ti:3000 | xargs kill -9

# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Clear all caches
npm cache clean --force
rm -rf node_modules/.vite
rm -rf node_modules/.cache

# Reinstall everything
rm -rf node_modules package-lock.json
npm install

# Reset git (dangerous!)
git clean -fdx
git reset --hard HEAD
```

## 🔥 Quick Commands

```bash
# Start fresh development
npm install && npm run dev

# Quick build test
npm run build && npm run preview

# Full cleanup and rebuild
rm -rf node_modules dist && npm install && npm run build

# Deploy to Vercel
vercel --prod

# Deploy to Netlify
npm run build && netlify deploy --prod --dir=dist
```

## 📋 Pre-Commit Checklist

```bash
# Run before committing
npm run lint                  # Check for lint errors
npm run build                 # Ensure it builds
npm run preview              # Test the build
# git add . && git commit     # Commit if all pass
```

## 🎓 Learning Commands

```bash
# Explore package.json scripts
npm run

# View package info
npm info <package-name>

# View package versions
npm view <package-name> versions

# Check React version
npm ls react

# Check all Vite-related packages
npm ls | grep vite
```

## 💡 Tips

### Development
- Use `npm run dev -- --host` to test on mobile
- Add `console.log` statements and check browser console
- Use React DevTools for component inspection
- Use Chrome Performance tab for 60fps validation

### Building
- Always test production build before deploying
- Check bundle size after adding new packages
- Use code splitting for large features
- Optimize images before adding to project

### Debugging
- Check browser console first
- Use React DevTools Profiler
- Monitor network tab for slow requests
- Check localStorage for state issues

### Performance
- Keep bundle size under 500KB
- Lazy load heavy components
- Use React.memo for expensive renders
- Optimize images (WebP, proper sizing)

---

## Quick Start (New Developer)

```bash
# 1. Clone and setup
git clone <repo-url>
cd Dino-ventures
npm install

# 2. Start development
npm run dev

# 3. Build and test
npm run build
npm run preview

# 4. Deploy
vercel --prod
```

## Quick Deploy (Existing Project)

```bash
# Build
npm run build

# Deploy to Vercel
vercel --prod

# Deploy to Netlify
netlify deploy --prod --dir=dist

# Deploy to GitHub Pages
npm run deploy
```

---

**Pro Tip**: Bookmark this file for quick command reference! 🔖
