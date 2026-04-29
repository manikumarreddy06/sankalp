# Sankalp - Telugu Bhakti Status App

## Overview
A React Native / Expo mobile application for discovering, generating, and sharing devotional (Bhakti) content in Telugu. Features include a Status Maker for creating devotional images, audio books for sacred texts, and social sharing capabilities.

## Tech Stack
- **Framework:** Expo SDK 54 with React Native 0.81.5
- **Language:** TypeScript
- **Backend/Database:** Firebase Firestore
- **Image Hosting:** Cloudinary
- **Media:** expo-av for audio, expo-image for images
- **Fonts:** Telugu fonts (Mandali, Ramabhadra, Tenali Ramakrishna)
- **Package Manager:** npm

## Project Structure
- `App.tsx` - Main entry point and Home screen
- `index.ts` - Root component registration
- `src/components/` - Reusable UI components (StatusCard, SwipeableCard, etc.)
- `src/screens/` - App screens (AudioBooks, BhaktiPlayer, etc.)
- `src/services/` - Firebase, ads, notifications integrations
- `src/hooks/` - Custom hooks (useContent, useInterstitialAd)
- `src/types/` - TypeScript interfaces
- `src/data/` - Fallback local data (slokas, images, books)
  - `books.ts` — 8 books (4 audio + 4 eBooks) with full Hindu mythology content
- `src/utils/` - Helper utilities
- `assets/` - Static images, icons, splash screen
- `generated_content/` - Cached generated JSON files

## Running the App
The app runs in web mode via Expo on port 5000:
```
npx expo start --web --port 5000
```

## Workflow
- **Start application**: `npx expo start --web --port 5000` (port 5000, webview)

## Key Features
- Status Maker: Create customized devotional images with slokas and god images
- Audio Books: Listen to Bhagavad Gita, Ramayana, Mahabharata
- Content Discovery: Categories for various Hindu deities and festivals
- Social Sharing: Share generated content to WhatsApp, Instagram, etc.
- Google Mobile Ads integration

## Notes
- The app is primarily designed for Android/iOS but runs in web mode for development
- Firebase config requires `google-services.json` for Android builds
- Google Mobile Ads iOS app ID is not configured (only Android is set up)
