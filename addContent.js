const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ─── CONFIG — edit these ───────────────────────────────
const CLOUDINARY_CLOUD_NAME = 'dttjp9djs';
const CLOUDINARY_API_KEY    = '754133528562937';
const CLOUDINARY_API_SECRET = '8lWEfQ8vKu-52qX8igrDJuUuXYU';
const GITHUB_REPO_PATH      = 'C:\\Users\\manikumar reddy\\Desktop\\sankalp\\telugu-bhakti-assets';
const CONTENT_JSON_PATH     = path.join(GITHUB_REPO_PATH, 'content.json');
const BACKUP_JSON_PATH      = path.join(GITHUB_REPO_PATH, 'content.json.backup');
const NEW_IMAGES_DIR        = path.join(__dirname, 'new_images');
// ──────────────────────────────────────────────────────

cloudinary.config({
  cloud_name: 'dttjp9djs',
  api_key:    '754133528562937',
  api_secret: '8lWEfQ8vKu-52qX8igrDJuUuXYU',
});

const GOD_MAP = {
  krishna:       'Krishna',
  radha:         'Krishna',
  govinda:       'Krishna',
  balgopal:      'Krishna',
  vasudeva:      'Krishna',
  shiva:         'Shiva',
  siva:          'Shiva',
  mahadev:       'Shiva',
  shankar:       'Shiva',
  nataraja:      'Shiva',
  ganesha:       'Ganesha',
  ganesh:        'Ganesha',
  vinayaka:      'Ganesha',
  ganapati:      'Ganesha',
  hanuman:       'Hanuman',
  anjaneya:      'Hanuman',
  maruti:        'Hanuman',
  rama:          'Rama',
  ram:           'Rama',
  sita:          'Rama',
  ramar:         'Rama',
  lakshmi:       'Lakshmi',
  laxmi:         'Lakshmi',
  mahalakshmi:   'Lakshmi',
  murugan:       'Murugan',
  kartikeya:     'Murugan',
  subramanya:    'Murugan',
  skanda:        'Murugan',
  saraswati:     'Saraswati',
  durga:         'Durga',
  durgamma:      'Durga',
  chamundi:      'Durga',
  venkateshwara: 'Venkateshwara',
  venkateswara:  'Venkateshwara',
  balaji:        'Venkateshwara',
  tirupati:      'Venkateshwara',
  srinivasa:     'Venkateshwara',
  ayyappa:       'Ayyappa',
  ayappa:        'Ayyappa',
  swamy:         'Ayyappa',
  narasimha:     'Narasimha',
  narsimha:      'Narasimha',
  ugra:          'Narasimha',
  saibaba:       'SaiBaba',
  sai:           'SaiBaba',
  shirdi:        'SaiBaba',
};

// ─── HELPER FUNCTIONS ─────────────────────────────────

function getGodName(filename) {
  const base = path.basename(filename, path.extname(filename)).toLowerCase();
  for (const [key, value] of Object.entries(GOD_MAP)) {
    if (base.startsWith(key) || base.includes(key)) return value;
  }
  return null; // Return null if not detected
}

function validateJson(content) {
  try {
    JSON.parse(JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
}

function checkMissingQuotes(content) {
  const godsWithImages = new Set((content.images || []).map(img => img.godName));
  const allQuotes = [
    ...(content.quotes || []),
    ...(content.quotes_bhagavad_gita || []),
    ...(content.quotes_ramayana || []),
    ...(content.quotes_upanishads || []),
    ...(content.quotes_mahabharata || []),
    ...(content.quotes_puranas || []),
    ...(content.quotes_modern_devotional || [])
  ];
  const godsWithQuotes = new Set(allQuotes.map(q => q.godName));
  return [...godsWithImages].filter(g => !godsWithQuotes.has(g));
}

async function uploadToCloudinary(filePath) {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: 'telugu-bhakti',
  });
  const publicId = result.public_id;
  const url      = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/f_webp,q_70,w_400/${publicId}`;
  const thumbUrl = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/e_blur:2000,w_32,h_32,f_auto/${publicId}`;
  return { publicId, url, thumbUrl };
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ─── MAIN ─────────────────────────────────────────────

async function main() {
  console.log('');
  console.log('🚀 Sankalp Content Updater');
  console.log('==========================\n');

  // ── STEP 1: Check new_images folder ──────────────────
  if (!fs.existsSync(NEW_IMAGES_DIR)) {
    fs.mkdirSync(NEW_IMAGES_DIR);
    console.log('✓ Created new_images/ folder');
    console.log('  Add your images there and run again.\n');
    return;
  }

  const allFiles = fs.readdirSync(NEW_IMAGES_DIR);
  const imageFiles = allFiles.filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));

  if (imageFiles.length === 0) {
    console.log('No images found in new_images/ folder.');
    console.log('Add images named with god prefix (e.g. shiva_1.jpg) and run again.\n');
    return;
  }

  console.log(`Found ${imageFiles.length} image(s) in new_images/\n`);

  // ── STEP 2: Validate god names before doing anything ─
  console.log('Validating filenames...');
  const validFiles = [];
  const invalidFiles = [];

  for (const file of imageFiles) {
    const godName = getGodName(file);
    if (godName) {
      validFiles.push({ file, godName });
      console.log(`  ✓ ${file} → ${godName}`);
    } else {
      invalidFiles.push(file);
      console.log(`  ✗ ${file} → Could not detect god name`);
    }
  }

  if (invalidFiles.length > 0) {
    console.log('\n⚠ These files have unrecognized god names:');
    invalidFiles.forEach(f => console.log(`  - ${f}`));
    console.log('\nRename them with a recognized god prefix:');
    console.log('  krishna, shiva, ganesha, hanuman, lakshmi,');
    console.log('  murugan, rama, saraswati, durga, venkateshwara, ayyappa');
    console.log('\nSkipping unrecognized files. Processing valid files only.\n');
  }

  if (validFiles.length === 0) {
    console.log('No valid images to process. Rename files and try again.');
    return;
  }

  // ── STEP 3: Pull latest content.json from GitHub ─────
  console.log('Syncing with GitHub...');
  try {
    execSync('git fetch origin', { cwd: GITHUB_REPO_PATH, stdio: 'pipe' });
    execSync('git reset --hard origin/main', { cwd: GITHUB_REPO_PATH, stdio: 'pipe' });
    console.log('✓ Synced with GitHub\n');
  } catch (e) {
    console.log('⚠ Could not sync with GitHub:', e.message);
    console.log('  Continuing with local content.json\n');
  }

  // ── STEP 4: Load content.json ─────────────────────────
  let content;
  try {
    const raw = fs.readFileSync(CONTENT_JSON_PATH, 'utf8');
    content = JSON.parse(raw);
    
    // Support new JSON structure where quotes are split into categories
    if (!content.quotes) {
      content.quotes = [];
    }
    const totalQuotes = content.quotes.length + 
      (content.quotes_bhagavad_gita?.length || 0) +
      (content.quotes_ramayana?.length || 0) +
      (content.quotes_upanishads?.length || 0) +
      (content.quotes_mahabharata?.length || 0) +
      (content.quotes_puranas?.length || 0) +
      (content.quotes_modern_devotional?.length || 0);

    console.log(`✓ Loaded content.json`);
    console.log(`  Version: ${content.version}`);
    console.log(`  Images:  ${content.images?.length || 0}`);
    console.log(`  Quotes:  ${totalQuotes}\n`);
  } catch (e) {
    console.log('✗ Failed to load content.json:', e.message);
    console.log('  Make sure repo is cloned at:', GITHUB_REPO_PATH);
    return;
  }

  // ── STEP 5: Create backup ─────────────────────────────
  fs.writeFileSync(BACKUP_JSON_PATH, JSON.stringify(content, null, 2), 'utf8');
  console.log('✓ Backup created\n');

  // ── STEP 6: Upload images to Cloudinary ──────────────
  console.log(`Uploading ${validFiles.length} image(s) to Cloudinary...`);
  const newImages = [];
  const failedFiles = [];

  for (const { file, godName } of validFiles) {
    const filePath = path.join(NEW_IMAGES_DIR, file);
    console.log(`\n  Processing: ${file} (${godName})`);

    try {
      const { publicId, url, thumbUrl } = await uploadToCloudinary(filePath);
      const id = publicId
        .replace('telugu-bhakti/', '')
        .replace(/[^a-zA-Z0-9]/g, '_');

      // Check for duplicate
      const alreadyExists = content.images.some(
        img => img.id === id || img.url === url
      );

      if (alreadyExists) {
        console.log(`  ⚠ Already exists — skipping: ${id}`);
      } else {
        newImages.push({ id, godName, url, thumbUrl });
        console.log(`  ✓ Uploaded: ${id}`);
      }
    } catch (e) {
      console.log(`  ✗ Upload failed: ${e.message}`);
      failedFiles.push(file);
    }
  }

  if (newImages.length === 0) {
    console.log('\nNo new images to add. Exiting.');
    return;
  }

  // ── STEP 7: Update content ────────────────────────────
  content.images  = [...content.images, ...newImages];
  content.version = content.version + 1;

  // ── STEP 8: Validate JSON ─────────────────────────────
  if (!validateJson(content)) {
    console.log('\n✗ JSON validation failed — restoring backup');
    fs.copyFileSync(BACKUP_JSON_PATH, CONTENT_JSON_PATH);
    return;
  }
  console.log('\n✓ JSON validation passed');

  // ── STEP 9: Check for missing quotes ─────────────────
  const missingQuotes = checkMissingQuotes(content);
  if (missingQuotes.length > 0) {
    console.log('\n⚠ WARNING: These gods have images but NO quotes:');
    missingQuotes.forEach(g => console.log(`  - ${g}`));
    console.log('  Add quotes for these gods to content.json on GitHub');
  }

  // ── STEP 10: Write updated content.json ──────────────
  fs.writeFileSync(
    CONTENT_JSON_PATH,
    JSON.stringify(content, null, 2),
    'utf8'
  );
  console.log('✓ content.json updated');

  // ── STEP 11: Push to GitHub ───────────────────────────
  console.log('\nPushing to GitHub...');
  try {
    execSync('git add content.json', {
      cwd: GITHUB_REPO_PATH,
      stdio: 'inherit'
    });
    execSync(
      `git commit -m "add ${newImages.length} image(s) - version ${content.version}"`,
      { cwd: GITHUB_REPO_PATH, stdio: 'inherit' }
    );
    execSync('git push origin main', {
      cwd: GITHUB_REPO_PATH,
      stdio: 'inherit'
    });
    console.log('✓ Pushed to GitHub successfully');
  } catch (e) {
    console.log('✗ Git push failed:', e.message);
    console.log('  Run these commands manually:');
    console.log(`  cd ${GITHUB_REPO_PATH}`);
    console.log('  git add content.json');
    console.log(`  git commit -m "add images version ${content.version}"`);
    console.log('  git push origin main');
  }

  // ── STEP 12: Delete processed images ─────────────────
  console.log('\nCleaning up new_images/...');
  for (const { file } of validFiles) {
    if (!failedFiles.includes(file)) {
      try {
        fs.unlinkSync(path.join(NEW_IMAGES_DIR, file));
        console.log(`  ✓ Deleted: ${file}`);
      } catch {
        console.log(`  ⚠ Could not delete: ${file}`);
      }
    }
  }

  // ── SUMMARY ───────────────────────────────────────────
  console.log('\n==========================');
  console.log('✓ Done!');
  console.log(`✓ Images added:  ${newImages.length}`);
  console.log(`✓ Total images:  ${content.images.length}`);
  const totalQuotes = content.quotes.length + 
    (content.quotes_bhagavad_gita?.length || 0) +
    (content.quotes_ramayana?.length || 0) +
    (content.quotes_upanishads?.length || 0) +
    (content.quotes_mahabharata?.length || 0) +
    (content.quotes_puranas?.length || 0) +
    (content.quotes_modern_devotional?.length || 0);

  console.log(`✓ Total quotes:  ${totalQuotes}`);
  console.log(`✓ New version:   ${content.version}`);

  if (failedFiles.length > 0) {
    console.log(`\n⚠ Failed files (${failedFiles.length}):`);
    failedFiles.forEach(f => console.log(`  - ${f}`));
    console.log('  These files were NOT deleted from new_images/');
    console.log('  Fix the issue and run script again');
  }

  if (missingQuotes.length > 0) {
    console.log('\n⚠ Action needed:');
    console.log('  Add Telugu quotes for these gods in content.json:');
    missingQuotes.forEach(g => console.log(`  - ${g}`));
  }

  console.log('\n✓ Wait 2-3 minutes for GitHub Pages to update');
  console.log('✓ Users get new content on next app open');
  console.log('\nVerify at:');
  console.log('  https://manikumarreddy06.github.io/telugu-bhakti-assets/content.json');
}

main().catch(e => {
  console.error('\n✗ Script failed:', e.message);
  process.exit(1);
});