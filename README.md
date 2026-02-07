# SamajSaathi Video Platform

A YouTube-like video streaming platform built with React and TypeScript. This project was created for the Dino Ventures frontend engineering assignment.

## What it does

This is a full-featured video player application that works on both mobile and desktop. You can watch videos, browse recommendations, and use keyboard shortcuts just like on YouTube. The player remembers where you left off and lets you minimize it to a small window while browsing other content.

## Tech Stack

Built with:
- React 18 and TypeScript
- Vite for blazing fast builds
- TailwindCSS for styling
- Framer Motion for animations
- Zustand for state management
- React Router for navigation

## Quick Start

```bash
npm install
npm run dev
```

That's it. The app will open at `http://localhost:3000`.

## Features

### Video Player
The player supports multiple viewing modes: default view with a sidebar, theater mode for wider videos, fullscreen, and a mini player that floats at the bottom right. It uses the YouTube IFrame API so all YouTube videos work perfectly.

### Keyboard Shortcuts
- Space or K: Play/Pause
- J: Rewind 10 seconds
- L: Forward 10 seconds
- F: Fullscreen
- M: Mute/Unmute
- T: Theater mode
- I: Minimize to mini player

### Mobile Experience
The mobile version has touch-friendly controls and works in both portrait and landscape. You can drag down on the video to minimize it, and the player stays sticky while you scroll through suggestions.

### State Persistence
The app remembers your watch progress, volume preferences, and even which video you were watching if you close the tab and come back later. Everything is saved to localStorage.

## Project Structure

The code is organized by features:

- `src/app` - Main app setup and routing
- `src/features/home` - Homepage with video grid
- `src/features/player` - Video player and related components
- `src/components` - Reusable UI components
- `src/lib` - Utility functions and mock data
- `src/styles` - Global CSS and TailwindCSS config

## Building for Production

```bash
npm run build
npm run preview
```

The build creates optimized bundles with code splitting. Total bundle size is around 500KB gzipped.

## Browser Support

Works on all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

## Implementation Notes

### Player State Management
Uses Zustand for global player state. The store is persisted to localStorage so your settings survive page reloads. The YouTube player instance is carefully managed to prevent duplicate initialization.

### Resume Position
Videos automatically resume from where you stopped watching. Position is saved every 2 seconds during playback. Won't resume if you're within the first 5 seconds or last 10 seconds of the video.

### Mini Player
The mini player is rendered in a React Portal outside the normal component tree. This lets it persist when you navigate to different pages. Clicking the back button automatically minimizes the player instead of closing it.

## Performance

The app is optimized for real-world use:
- Lazy loading for routes and images
- React.memo for expensive components
- Code splitting with dynamic imports
- Intersection Observer for lazy loading thumbnails
- TailwindCSS JIT mode for minimal CSS

Lighthouse scores typically hit 90+ across all categories.

## Known Limitations

- Currently uses mock data instead of a real API
- No user authentication or comments
- Some YouTube videos block embedding (those will show an error)
- No video upload functionality (yet)

## Future Improvements

Things I'd add if I had more time:
- Real backend API with PostgreSQL
- User authentication and profiles
- Comments and likes
- Search functionality
- Playlists
- Video quality selector
- Playback speed control
- Subtitles/captions

## License

MIT License - feel free to use this code however you want.

## Contact

Built by Vishwajeet Trivedi for the Dino Ventures frontend assignment.

If you have questions or find bugs, open an issue on GitHub.
