import { AppContent, CardState, Festival, GodImage, TeluguQuote } from '../types/index';

export function getTodayGod(): string {
    const day = new Date().getDay();
    switch (day) {
        case 0:
            return 'Krishna';
        case 1:
            return 'Shiva';
        case 2:
            return 'Murugan';
        case 3:
            return 'Venkateshwara';
        case 4:
            return 'Venkateshwara';
        case 5:
            return 'Lakshmi';
        case 6:
            return 'Hanuman';
        default:
            return 'Krishna';
    }
}

// 1. Signature restored to expect Festival[]
export function getTodayFestival(festivals: Festival[]): Festival | null {
    if (!festivals || festivals.length === 0) return null;

    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const todayWithHyphen = `${month}-${day}`;
    const todayWithoutHyphen = `${month}${day}`;

    return festivals.find(
        (f) => f.mmdd === todayWithHyphen || f.mmdd === todayWithoutHyphen
    ) ?? null;
}

export function getRandomCard(
    content: AppContent,
    excludeIds: string[] = [],
): CardState {
    // 2. FIX: We now correctly pass content.festivals (which is a Festival[])
    const festival = getTodayFestival(content.festivals);
    const todayGod = festival ? festival.godName : getTodayGod();

    let allAvailable: GodImage[] = content.images.filter(
        (img) => !excludeIds.includes(img.id),
    );
    if (allAvailable.length === 0) {
        allAvailable = [...content.images];
    }

    const todayImages = allAvailable.filter((img) => img.godName === todayGod);
    const otherImages = allAvailable.filter((img) => img.godName !== todayGod);

    let availableImages: GodImage[];

    if (todayImages.length >= 2) {
        availableImages = todayImages;
    } else if (todayImages.length === 1) {
        availableImages = Math.random() < 0.5 ? todayImages : otherImages;
    } else {
        availableImages = allAvailable;
    }

    if (availableImages.length === 0) {
        availableImages = [...content.images];
    }

    let image = availableImages[Math.floor(Math.random() * availableImages.length)];

    let matchingQuotes: TeluguQuote[] = content.quotes.filter(
        (q) => q.godName === image.godName,
    );

    let quote: TeluguQuote;

    if (matchingQuotes.length > 0) {
        quote = matchingQuotes[Math.floor(Math.random() * matchingQuotes.length)];
    } else {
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
            quote = content.quotes[0];
            const fallbackImage = content.images.find(
                (img) => img.godName === quote.godName,
            ) ?? image;
            image = fallbackImage;
        }
    }

    return { image, quote };
}