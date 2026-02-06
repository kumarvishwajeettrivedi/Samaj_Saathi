# 🚀 Quick Start Guide

Get the Dino Ventures Video Player running in under 2 minutes!

## Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org))
- **npm** (comes with Node.js)
- A modern browser (Chrome, Firefox, Safari, Edge)

## Installation

```bash
# 1. Navigate to project directory
cd Dino-ventures

# 2. Install dependencies (takes ~1-2 minutes)
npm install

# 3. Start development server
npm run dev
```

The app will open automatically at **http://localhost:3000** 🎉

## What to Try

### 1. Browse Videos
- Scroll through categorized video feed
- Notice smooth animations and lazy image loading
- Try different categories (Technology, Gaming, Music, etc.)

### 2. Play a Video
- Click any video card
- Video auto-plays in full-screen
- Tap screen to show/hide controls
- Try skip buttons (±10 seconds) with ripple effect
- Drag progress bar to seek

### 3. Mini-Player
- While video is playing, click the back button
- Mini-player appears at bottom
- Navigate to other videos - mini-player persists!
- Tap mini-player to restore full-screen
- Try dragging mini-player down to close

### 4. Related Videos
- In player view, swipe up from bottom
- Try different snap points (peek, half, full)
- Videos filtered by current category
- Click any video to switch instantly

### 5. Test Gestures
- **Drag mini-player**: Smooth 60fps animation
- **Swipe drawer**: Physics-based snapping
- **Tap controls**: Instant feedback
- All optimized for mobile!

## Project Scripts

```bash
# Development server with HMR
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Run tests (when implemented)
npm run test
```

## Project Structure (Simplified)

```
src/
├── app/                    # App setup & routing
├── features/
│   ├── home/              # Video feed & cards
│   └── player/            # Video player & mini-player
├── components/ui/         # Reusable UI components
└── styles/                # Global styles
```

## Key Features Checklist

Try these features to see the app in action:

- [ ] Browse categorized videos
- [ ] Click a video to play
- [ ] Use play/pause controls
- [ ] Try skip forward/backward
- [ ] Drag progress bar to seek
- [ ] Go back to enable mini-player
- [ ] Tap mini-player to restore
- [ ] Drag mini-player down to close
- [ ] Swipe up for related videos
- [ ] Switch videos from drawer
- [ ] Test on mobile device

## Mobile Testing

### Using Your Phone

**Option 1: Same Network**
1. Find your local IP: `ifconfig` (Mac/Linux) or `ipconfig` (Windows)
2. Start dev server: `npm run dev`
3. On phone, visit: `http://YOUR_IP:3000`

**Option 2: ngrok (Remote Access)**
```bash
# Install ngrok
npm install -g ngrok

# In one terminal
npm run dev

# In another terminal
ngrok http 3000
```
Use the ngrok URL on any device!

### Browser DevTools (Desktop)

1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select iPhone/Android device
4. Enable touch simulation

## Troubleshooting

### Port 3000 Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or edit vite.config.ts to use different port
server: { port: 3001 }
```

### Dependencies Won't Install
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Build Fails
```bash
# Check Node version (needs 18+)
node --version

# Update Node if needed
nvm install 18
nvm use 18
```

### Videos Won't Play
- YouTube videos require internet connection
- Check browser console for errors
- Try a different video
- Verify React Player is installed

### Mini-Player Not Persisting
- Check browser allows localStorage
- Try non-incognito mode
- Clear browser data and retry

## Next Steps

1. **Customize**: Edit mock data in `src/lib/api/mockData.ts`
2. **Style**: Modify Tailwind config in `tailwind.config.js`
3. **Deploy**: See [DEPLOYMENT.md](DEPLOYMENT.md) for hosting options
4. **Extend**: Add new features from [IMPLEMENTATION.md](IMPLEMENTATION.md)

## Getting Help

- **README**: [README.md](README.md) - Full documentation
- **Implementation**: [IMPLEMENTATION.md](IMPLEMENTATION.md) - Technical details
- **Deployment**: [DEPLOYMENT.md](DEPLOYMENT.md) - How to deploy

## Performance Tips

For best experience during development:

1. **Chrome DevTools Performance Tab**
   - Record while dragging mini-player
   - Should see 60fps (16.6ms per frame)

2. **React DevTools Profiler**
   - Install React DevTools extension
   - Profile component renders
   - Look for unnecessary re-renders

3. **Network Throttling**
   - Test on "Fast 3G" to simulate mobile
   - Verify lazy loading works
   - Check image optimization

## What's Next?

After exploring the app:

1. Read [IMPLEMENTATION.md](IMPLEMENTATION.md) for architecture details
2. Check [DEPLOYMENT.md](DEPLOYMENT.md) to deploy your own version
3. Explore the codebase to understand patterns
4. Try adding your own features!

---

**Enjoy exploring Dino Ventures Video Player! 🦕🎥**

Questions? Check the documentation files or open an issue.
