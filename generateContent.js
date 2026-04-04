const fs = require('fs');
const path = require('path');
const https = require('https');

const GEMINI_API_KEY = 'AIzaSyAHUtG8NtYZdcSqbjKO1TS5i126JoGhslA';
const OUTPUT_DIR = './generated_content';
const IMAGES_DIR = './generated_content/images';
const QUOTES_FILE = './generated_content/quotes.json';

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR);
if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR);

const godList = [
    { id: 'krishna', name: 'Krishna', telugu: 'కృష్ణ' },
    { id: 'shiva', name: 'Shiva', telugu: 'శివ' },
    { id: 'ganesha', name: 'Ganesha', telugu: 'గణేష' },
    { id: 'hanuman', name: 'Hanuman', telugu: 'హనుమాన్' },
    { id: 'lakshmi', name: 'Lakshmi', telugu: 'లక్ష్మి' },
    { id: 'saraswati', name: 'Saraswati', telugu: 'సరస్వతి' },
    { id: 'rama', name: 'Rama', telugu: 'రామ' },
    { id: 'venkateshwara', name: 'Venkateshwara', telugu: 'వెంకటేశ్వర' },
    { id: 'durga', name: 'Durga', telugu: 'దుర్గ' },
    { id: 'murugan', name: 'Murugan', telugu: 'మురుగన్' },
];

async function callGeminiText(prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
    const body = JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
    });

    return new Promise((resolve, reject) => {
        const req = https.request(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body)
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    console.log('    API Response:', JSON.stringify(json).substring(0, 200));
                    if (json.error) {
                        reject(new Error(json.error.message));
                        return;
                    }
                    const text = json.candidates[0].content.parts[0].text;
                    resolve(text);
                } catch (e) {
                    console.log('    Raw response:', data.substring(0, 300));
                    reject(e);
                }
            });
        });
        req.on('error', reject);
        req.write(body);
        req.end();
    });
}


async function generateQuotes() {
    console.log('\n📜 Generating Telugu quotes...\n');
    const allQuotes = [];

    for (const god of godList) {
        console.log(`  Generating quotes for ${god.name}...`);
        try {
            const prompt = `Generate 5 short devotional quotes about Lord/Goddess ${god.name} in Telugu language.

Rules:
- Each quote must be in Telugu script only
- Maximum 100 characters per quote
- Should be spiritual, positive, and meaningful
- Add 🙏 emoji at the end of each quote
- Return ONLY a JSON array like this, nothing else:
["quote1 🙏", "quote2 🙏", "quote3 🙏", "quote4 🙏", "quote5 🙏"]`;

            const response = await callGeminiText(prompt);
            const cleaned = response.replace(/```json|```/g, '').trim();
            const quotes = JSON.parse(cleaned);

            quotes.forEach((text, index) => {
                allQuotes.push({
                    id: `${god.id}_q${index + 1}`,
                    text: text,
                    godName: god.name
                });
            });

            console.log(`  ✓ ${quotes.length} quotes generated for ${god.name}`);
            await new Promise(r => setTimeout(r, 1000));

        } catch (e) {
            console.log(`  ✗ Failed for ${god.name}:`, e.message);
            allQuotes.push({
                id: `${god.id}_q1`,
                text: `${god.telugu} నామాన్ని జపించండి 🙏`,
                godName: god.name
            });
        }
    }

    fs.writeFileSync(QUOTES_FILE, JSON.stringify(allQuotes, null, 2));
    console.log(`\n✓ Total quotes generated: ${allQuotes.length}`);
    console.log(`✓ Saved to: ${QUOTES_FILE}`);
    return allQuotes;
}

async function generateFirestoreScript(quotes) {
    console.log('\n📝 Generating Firestore upload script...\n');

    const images = godList.flatMap((god, i) => [
        {
            id: `${god.id}1`,
            godName: god.name,
            url: `https://manikumarreddy06.github.io/telugu-bhakti-assets/images/${god.id}1.jpg`
        },
        {
            id: `${god.id}2`,
            godName: god.name,
            url: `https://manikumarreddy06.github.io/telugu-bhakti-assets/images/${god.id}2.jpg`
        },
        {
            id: `${god.id}3`,
            godName: god.name,
            url: `https://manikumarreddy06.github.io/telugu-bhakti-assets/images/${god.id}3.jpg`
        }
    ]);

    const script = `
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const content = {
  version: 2,
  images: ${JSON.stringify(images, null, 2)},
  quotes: ${JSON.stringify(quotes, null, 2)},
  festivals: [
    { mmdd: '08-26', godName: 'Krishna',  label: 'జన్మాష్టమి'     },
    { mmdd: '02-26', godName: 'Shiva',    label: 'మహాశివరాత్రి'   },
    { mmdd: '09-07', godName: 'Ganesha',  label: 'వినాయక చవితి'  },
    { mmdd: '10-12', godName: 'Lakshmi',  label: 'దీపావళి'        },
    { mmdd: '04-14', godName: 'Hanuman',  label: 'హనుమాన్ జయంతి' },
    { mmdd: '10-02', godName: 'Durga',    label: 'నవరాత్రి'       },
    { mmdd: '11-15', godName: 'Saraswati',label: 'సరస్వతి పూజ'   }
  ]
};

async function update() {
  try {
    await db.collection('app').doc('content').set(content);
    console.log('✓ Content updated - version 2');
    await db.collection('app').doc('meta').set({ version: 2 });
    console.log('✓ Meta updated - version 2');
    console.log('✓ Images:', content.images.length);
    console.log('✓ Quotes:', content.quotes.length);
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
}

update();
`;

    fs.writeFileSync('./updateFirestore.js', script);
    console.log('✓ Saved updateFirestore.js');
    console.log('  Run it after uploading images to GitHub:');
    console.log('  node updateFirestore.js');
}

async function main() {
    console.log('🚀 Telugu Bhakti Content Generator');
    console.log('====================================\n');
    console.log('This script generates:');
    console.log('  • 50 Telugu quotes (5 per god, 10 gods)');
    console.log('  • updateFirestore.js to upload everything\n');
    console.log('After running:');
    console.log('  1. Generate images with Gemini using the prompts');
    console.log('  2. Upload images to GitHub Pages');
    console.log('  3. Run: node updateFirestore.js\n');

    const quotes = await generateQuotes();
    await generateFirestoreScript(quotes);

    console.log('\n====================================');
    console.log('✓ Done! Next steps:');
    console.log('1. Check generated_content/quotes.json');
    console.log('2. Generate images with Gemini prompts');
    console.log('3. Upload images to GitHub Pages');
    console.log('4. node updateFirestore.js');
}

main().catch(console.error);