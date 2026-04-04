import { useState, useEffect, useRef, useMemo } from 'react';
import { loadContent } from '../services/content';
import { getRandomCard, getTodayFestival } from '../utils/generator';
import { AppContent, CardState } from '../types/index';
import { fallbackContent } from '../data/fallback';

export default function useContent() {
  const [content, setContent] = useState<AppContent | null>(null);
  const [card, setCard] = useState<CardState | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const shownImageIds = useRef<string[]>([]);

  useEffect(() => {
    async function init() {
      try {
        const data = await loadContent();
        setContent(data);
        const initialCard = getRandomCard(data, []);
        setCard(initialCard);
        shownImageIds.current = [initialCard.image.id];
      } catch (err) {
        setError('Content load failed, using offline data');
        const data = fallbackContent;
        setContent(data);
        const initialCard = getRandomCard(data, []);
        setCard(initialCard);
        shownImageIds.current = [initialCard.image.id];
      } finally {
        setLoading(false);
      }
    }
    
    init();
  }, []);

  const generateNewCard = () => {
    if (!content) return;
    const newCard = getRandomCard(content, shownImageIds.current);
    setCard(newCard);
    
    // Keep max 5 recent images in the avoid-list
    shownImageIds.current = [...shownImageIds.current.slice(-4), newCard.image.id];
  };

  const festivalToday = useMemo(() => {
    if (!content) return null;
    const festival = getTodayFestival(content.festivals);
    return festival ? festival.label : null;
  }, [content]);

  return {
    card,
    loading,
    error,
    generateNewCard,
    festivalToday
  };
}
