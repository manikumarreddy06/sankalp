import { CardState } from '../types/index';

export const localImages: Record<string, any> = {
  krishna_tiny: require('../../assets/images/krishna_tiny.jpg'),
  shiva_tiny: require('../../assets/images/shiva_tiny.jpg'),
  ganesha_tiny: require('../../assets/images/ganesha_tiny.jpg'),
};

export const localFallbackCards: CardState[] = [
  {
    image: { id: 'krishna_tiny', godName: 'Krishna', url: '', thumbUrl: '' },
    quote: {
      id: 'lq1',
      text: 'భక్తి ఉన్న చోటే భగవంతుడు ఉంటాడు 🙏',
      godName: 'Krishna',
    },
  },
  {
    image: { id: 'shiva_tiny', godName: 'Shiva', url: '', thumbUrl: '' },
    quote: {
      id: 'lq2',
      text: 'ఓం నమః శివాయ 🙏',
      godName: 'Shiva',
    },
  },
  {
    image: { id: 'ganesha_tiny', godName: 'Ganesha', url: '', thumbUrl: '' },
    quote: {
      id: 'lq3',
      text: 'గణపతి బప్పా మోరియా 🙏',
      godName: 'Ganesha',
    },
  },
];