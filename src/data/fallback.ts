import { AppContent } from '../types/index';

export const fallbackContent: AppContent = {
  version: 0,
  images: [
    { id: 'krishna1', godName: 'Krishna', url: '' },
    { id: 'shiva1', godName: 'Shiva', url: '' },
    { id: 'ganesha1', godName: 'Ganesha', url: '' },
    { id: 'hanuman1', godName: 'Hanuman', url: '' },
    { id: 'lakshmi1', godName: 'Lakshmi', url: '' },
  ],
  quotes: [
    { id: 'q1', text: 'భక్తి ఉన్న చోటే భగవంతుడు ఉంటాడు 🙏', godName: 'Krishna' },
    { id: 'q2', text: 'నమ్మకం ఉంటే దైవం తోడుంటుంది 🙏', godName: 'Shiva' },
    { id: 'q3', text: 'శ్రద్ధతో చేసిన పని ఎప్పుడూ ఫలిస్తుంది 🙏', godName: 'Ganesha' },
    { id: 'q4', text: 'ఓం నమః శివాయ 🙏', godName: 'Shiva' },
    { id: 'q5', text: 'జయ్ శ్రీ రామ్ 🙏', godName: 'Hanuman' },
    { id: 'q6', text: 'గణపతి బప్పా మోరియా 🙏', godName: 'Ganesha' },
    { id: 'q7', text: 'హరే కృష్ణ హరే రామ 🙏', godName: 'Krishna' },
    { id: 'q8', text: 'దైవం మీద విశ్వాసం జీవితం మార్చుతుంది 🙏', godName: 'Krishna' },
    { id: 'q9', text: 'ఆంజనేయాయ నమః 🙏', godName: 'Hanuman' },
    { id: 'q10', text: 'లక్ష్మీ దేవికి జయం 🙏', godName: 'Lakshmi' }
  ],
  festivals: [
    { mmdd: '08-26', godName: 'Krishna', label: 'జన్మాష్టమి' },
    { mmdd: '02-26', godName: 'Shiva', label: 'మహాశివరాత్రి' },
    { mmdd: '09-07', godName: 'Ganesha', label: 'వినాయక చవితి' },
    { mmdd: '10-12', godName: 'Lakshmi', label: 'దీపావళి' },
    { mmdd: '04-14', godName: 'Hanuman', label: 'హనుమాన్ జయంతి' }
  ]
};
