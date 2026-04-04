import { AppContent, CardState, Festival } from '../types/index';

export function getRandomCard(
  content: AppContent,
  excludeIds: string[] = []
): CardState {

  // Step 1: Pick a random image (avoiding recently shown ones)
  let availableImages = content.images.filter(
    img => !excludeIds.includes(img.id)
  );

  // If all images were recently shown, reset and use all
  if (availableImages.length === 0) {
    availableImages = content.images;
  }

  // Pick random image
  const image = availableImages[
    Math.floor(Math.random() * availableImages.length)
  ];

  // Step 2: Find quotes that match this god
  const matchingQuotes = content.quotes.filter(
    q => q.godName === image.godName
  );

  // Step 3: Pick from matching quotes if available
  // Otherwise pick any random quote as fallback
  const quotePool = matchingQuotes.length > 0
    ? matchingQuotes
    : content.quotes;

  const quote = quotePool[
    Math.floor(Math.random() * quotePool.length)
  ];

  return { image, quote };
}

export function getTodayFestival(festivals: Festival[]): Festival | null {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const todayStr = `${month}-${day}`;

  return festivals.find(f => f.mmdd === todayStr) ?? null;
}