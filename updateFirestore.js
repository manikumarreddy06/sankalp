const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const content = {
  images: [
    {
      id: 'krishna1',
      godName: 'Krishna',
      url: 'https://manikumarreddy06.github.io/telugu-bhakti-assets/images/krishna.jpg'
    },
    {
      id: 'shiva1',
      godName: 'Shiva',
      url: 'https://manikumarreddy06.github.io/telugu-bhakti-assets/images/shiva.jpg'
    },
    {
      id: 'ganesha1',
      godName: 'Ganesha',
      url: 'https://manikumarreddy06.github.io/telugu-bhakti-assets/images/ganesha.jpg'
    },
    {
      id: 'hanuman1',
      godName: 'Hanuman',
      url: 'https://manikumarreddy06.github.io/telugu-bhakti-assets/images/hanuman.jpg'
    },
    {
      id: 'lakshmi1',
      godName: 'Lakshmi',
      url: 'https://manikumarreddy06.github.io/telugu-bhakti-assets/images/lakshmi.jpg'
    },
    {
      id: 'murugan1',
      godName: 'Murugan',
      url: 'https://manikumarreddy06.github.io/telugu-bhakti-assets/images/murugan.png'
    },
    {
      id: 'vinayaka1',
      godName: 'Ganesha',
      url: 'https://manikumarreddy06.github.io/telugu-bhakti-assets/images/vinayaka.jpg'
    }
  ],

  quotes: [
    {
      id: 'krishna_q1',
      text: 'కృష్ణ నామాన్ని జపించండి 🙏',
      godName: 'Krishna'
    },
    {
      id: 'shiva_q1',
      text: 'శివ నామాన్ని జపించండి 🙏',
      godName: 'Shiva'
    },
    {
      id: 'ganesha_q1',
      text: 'గణేష నామాన్ని జపించండి 🙏',
      godName: 'Ganesha'
    },
    {
      id: 'hanuman_q1',
      text: 'హనుమాన్ నామాన్ని జపించండి 🙏',
      godName: 'Hanuman'
    },
    {
      id: 'lakshmi_q1',
      text: 'లక్ష్మి నామాన్ని జపించండి 🙏',
      godName: 'Lakshmi'
    },
    {
      id: 'saraswati_q1',
      text: 'సరస్వతి నామాన్ని జపించండి 🙏',
      godName: 'Saraswati'
    },
    {
      id: 'rama_q1',
      text: 'రామ నామాన్ని జపించండి 🙏',
      godName: 'Rama'
    },
    {
      id: 'venkateshwara_q1',
      text: 'వెంకటేశ్వర నామాన్ని జపించండి 🙏',
      godName: 'Venkateshwara'
    }
  ],

  festivals: [
    { mmdd: '08-26', godName: 'Krishna', label: 'జన్మాష్టమి' },
    { mmdd: '02-26', godName: 'Shiva', label: 'మహాశివరాత్రి' },
    { mmdd: '09-07', godName: 'Ganesha', label: 'వినాయక చవితి' },
    { mmdd: '10-12', godName: 'Lakshmi', label: 'దీపావళి' },
    { mmdd: '04-14', godName: 'Hanuman', label: 'హనుమాన్ జయంతి' },
    { mmdd: '10-02', godName: 'Durga', label: 'నవరాత్రి' },
    { mmdd: '11-15', godName: 'Saraswati', label: 'సరస్వతి పూజ' }
  ]
};

async function update() {
  try {
    await db.collection('app').doc('content').set(content);
    console.log('✓ Content updated');

    await db.collection('app').doc('meta').set({ version: 3 });
    console.log('✓ Meta updated');

    console.log('✓ Images:', content.images.length);
    console.log('✓ Quotes:', content.quotes.length);

    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
}

update();