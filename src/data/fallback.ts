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
      text: 'భక్తి ఉన్న చోటే భగవంతుడు ఉంటాడు',
      godName: 'Krishna',
    },
    {
      id: 'fq2',
      text: 'రాధే రాధే అని పిలిచే మనసులో ప్రేమ పెరుగుతుంది',
      godName: 'Krishna',
    },
    {
      id: 'fq3',
      text: 'హరే కృష్ణ హరే రామ అని జపిస్తే మనసుకు శాంతి లభిస్తుంది',
      godName: 'Krishna',
    },
    {
      id: 'fq4',
      text: 'ఓం నమః శివాయ',
      godName: 'Shiva',
    },
    {
      id: 'fq5',
      text: 'శివుని కృప ఉన్న చోట భయం ఉండదు',
      godName: 'Shiva',
    },
    {
      id: 'fq6',
      text: 'హర హర మహాదేవ అనే నామం మనసును బలంగా నిలబెడుతుంది',
      godName: 'Shiva',
    },
    {
      id: 'fq7',
      text: 'గణపతి బప్పా మోరియా',
      godName: 'Ganesha',
    },
    {
      id: 'fq8',
      text: 'ఓం గం గణపతయే నమః అని ప్రార్థిస్తే విఘ్నాలు తొలగుతాయి',
      godName: 'Ganesha',
    },
    {
      id: 'fq9',
      text: 'ప్రతి ప్రారంభానికి ముందు గణేశుని స్మరించడం శుభం',
      godName: 'Ganesha',
    },
    {
      id: 'fq10',
      text: 'భక్తితో పిలిస్తే గణేశుడు మార్గం చూపిస్తాడు',
      godName: 'Ganesha',
    },
  ],
  festivals: [
    { mmdd: '08-26', godName: 'Krishna', label: 'జన్మాష్టమి' },
    { mmdd: '03-05', godName: 'Shiva', label: 'మహాశివరాత్రి' },
    { mmdd: '09-07', godName: 'Ganesha', label: 'వినాయక చవితి' },
    { mmdd: '10-02', godName: 'Lakshmi', label: 'నవరాత్రి' },
    { mmdd: '10-12', godName: 'Lakshmi', label: 'దసరా' },
  ],
};
