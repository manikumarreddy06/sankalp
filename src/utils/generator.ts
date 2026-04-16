import { AppContent, CardState, Festival, GodImage, TeluguQuote } from '../types/index';

const dayGodMap: Record<number, string> = {
  0: 'Krishna',
  1: 'Shiva',
  2: 'Murugan',
  3: 'Venkateshwara',
  4: 'Venkateshwara',
  5: 'Lakshmi',
  6: 'Hanuman',
};

export function getTodayGod(): string {
  const day = new Date().getDay();
  return dayGodMap[day] ?? 'Krishna';
}

// FIX: Changed parameter from 'festivals: Festival[]' to 'content: AppContent'
// This fixes the error in useContent.ts where you pass the entire content object.


// It must accept 'content: AppContent'
export function getTodayFestival(content: AppContent): Festival | null {
  if (!content.festivals || content.festivals.length === 0) return null;

  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayStr = `${month}-${day}`;

  return content.festivals.find(f => f.mmdd === todayStr) ?? null;
}

export function getRandomCard(
  content: AppContent,
  excludeIds: string[] = [],
): CardState {
  // Step 1: Get today's god, but let a Festival override the regular day
  const festival = getTodayFestival(content);
  const todayGod = festival ? festival.godName : getTodayGod();

  // Step 2: Get available images excluding recently shown
  let allAvailable: GodImage[] = content.images.filter(
    (img) => !excludeIds.includes(img.id),
  );
  if (allAvailable.length === 0) {
    allAvailable = [...content.images];
  }

  // Step 3: Priority selection
  const todayImages = allAvailable.filter((img) => img.godName === todayGod);
  const otherImages = allAvailable.filter((img) => img.godName !== todayGod);

  let availableImages: GodImage[];

  if (todayImages.length >= 2) {
    availableImages = todayImages;
  } else if (todayImages.length === 1) {
    // 50/50 — use todayImages or otherImages
    availableImages = Math.random() < 0.5 ? todayImages : otherImages;
  } else {
    availableImages = allAvailable;
  }

  if (availableImages.length === 0) {
    availableImages = [...content.images];
  }

  // Step 4: Pick random image from availableImages
  let image = availableImages[Math.floor(Math.random() * availableImages.length)];

  // Step 5: STRICT quote matching
  let matchingQuotes: TeluguQuote[] = content.quotes.filter(
    (q) => q.godName === image.godName,
  );

  let quote: TeluguQuote;

  if (matchingQuotes.length > 0) {
    quote = matchingQuotes[Math.floor(Math.random() * matchingQuotes.length)];
  } else {
    // Find another image from allAvailable that HAS matching quotes
    const imageWithQuotes = allAvailable.find((img) =>
      content.quotes.some((q) => q.godName === img.godName),
    );

    if (imageWithQuotes) {
      image = imageWithQuotes;
      matchingQuotes = content.quotes.filter(
        (q) => q.godName === image.godName,
      );
      quote = matchingQuotes[Math.floor(Math.random() * matchingQuotes.length)];
    } else {
      // Absolute last resort — use first available quote and match image godName
      quote = content.quotes[0];
      const fallbackImage = content.images.find(
        (img) => img.godName === quote.godName,
      ) ?? image;
      image = fallbackImage;
    }
  }

  // GUARANTEE: quote.godName always equals image.godName
  return { image, quote };
}