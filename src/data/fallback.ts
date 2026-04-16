import { AppContent } from '../types/index';

export const fallbackContent: AppContent = {
  version: 0,
  images: [
    { id: 'krishna_tiny', godName: 'Krishna', url: '' },
    { id: 'shiva_tiny', godName: 'Shiva', url: '' },
    { id: 'ganesha_tiny', godName: 'Ganesha', url: '' },
  ],
  quotes: [
    {
      id: 'fq1',
      text: 'భక్తి ఉన్న చోటే భగవంతుడు ఉంటాడు 🙏',
      godName: 'Krishna',
    },
    {
      id: 'fq2',
      text: 'రాధే రాధే — ప్రేమతో పిలిచే చోట కృష్ణుడు నిత్యం ఉంటాడు 🙏',
      godName: 'Krishna',
    },
    {
      id: 'fq3',
      text: 'హరే కృష్ణ హరే రామ — భగవంతుని నామం మనసులో నిత్యం ఉండనీ 🙏',
      godName: 'Krishna',
    },
    {
      id: 'fq4',
      text: 'ఓం నమః శివాయ 🙏',
      godName: 'Shiva',
    },
    {
      id: 'fq5',
      text: 'శివుని కృప ఉన్న చోట భయం లేదు, బాధ లేదు 🙏',
      godName: 'Shiva',
    },
    {
      id: 'fq6',
      text: 'హర హర మహాదేవ — శివుని జయం జయం 🙏',
      godName: 'Shiva',
    },
    {
      id: 'fq7',
      text: 'గణపతి బప్పా మోరియా 🙏',
      godName: 'Ganesha',
    },
    {
      id: 'fq8',
      text: 'ఓం గం గణపతయే నమః — గణేశుడు సర్వ విఘ్నాలను తొలగిస్తాడు 🙏',
      godName: 'Ganesha',
    },
    {
      id: 'fq9',
      text: 'గణేశుడు మొదట పూజించబడాలి — ఆయనే సకల కార్యసిద్ధి ప్రదాత 🙏',
      godName: 'Ganesha',
    },
    {
      id: 'fq10',
      text: 'మోరియా మోరియా — గణపతి బప్పా మోరియా! 🙏',
      godName: 'Ganesha',
    },
  ],
  festivals: [
    { mmdd: '08-26', godName: 'Krishna', label: 'జన్మాష్టమి' },
    { mmdd: '03-05', godName: 'Shiva', label: 'మహా శివరాత్రి' },
    { mmdd: '09-07', godName: 'Ganesha', label: 'వినాయక చవితి' },
    { mmdd: '10-02', godName: 'Lakshmi', label: 'నవరాత్రి' },
    { mmdd: '10-12', godName: 'Lakshmi', label: 'దసరా' },
  ],
};
