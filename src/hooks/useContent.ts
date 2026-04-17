import { useState, useEffect, useCallback, useRef } from 'react';
import { Image } from 'react-native';
import { AppContent, CardState } from '../types';
import { loadContent } from '../services/content';
import { getRandomCard, getTodayFestival } from '../utils/generator';
import { fallbackContent } from '../data/fallback';
import { localFallbackCards } from '../data/localImages';

export const useContent = () => {
  const [content, setContent] = useState<AppContent | null>(null);
  const [card, setCard] = useState<CardState>(
    localFallbackCards[Math.floor(Math.random() * localFallbackCards.length)]
  );
  const [isReady, setIsReady] = useState(false);
  const shownIds = useRef<string[]>([]);

  useEffect(() => {
    async function init() {
      try {
        const data = await loadContent();
        setContent(data);
        const initialCard = getRandomCard(data, []);
        setCard(initialCard);
        shownIds.current = [initialCard.image.id];
        data.images.forEach(img => {
          if (img.url) Image.prefetch(img.url);
        });
      } catch {
        setContent(fallbackContent);
        setCard(getRandomCard(fallbackContent, []));
      } finally {
        setIsReady(true);
      }
    }
    init();
  }, []);

  const generateNewCard = useCallback(() => {
    const activeContent = content ?? fallbackContent;
    const newCard = getRandomCard(activeContent, shownIds.current);
    setCard(newCard);
    shownIds.current = [...shownIds.current.slice(-5), newCard.image.id];
    activeContent.images
      .filter(img => !shownIds.current.includes(img.id))
      .slice(0, 2)
      .forEach(img => {
        if (img.url) Image.prefetch(img.url);
      });
  }, [content]);

  return {
    card,
    isReady,
    generateNewCard,
    festivalToday: content ? getTodayFestival(content) : null
  };
};
