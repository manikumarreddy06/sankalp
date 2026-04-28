const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const repoPath = path.join(__dirname, '..', 'telugu-bhakti-assets');

console.log('1. Cleaning up the broken folder...');
try {
  fs.rmSync(repoPath, { recursive: true, force: true });
  console.log('✓ Broken folder removed.');
} catch (e) {
  console.log('✓ Folder already clear.');
}

console.log('\n2. Downloading fresh repository from GitHub (this requires internet)...');
try {
  execSync('git clone https://github.com/manikumarreddy06/telugu-bhakti-assets.git', {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit'
  });
  console.log('\n✅ SUCCESS! The repository is now properly connected to GitHub.');
  console.log('👉 You can now run: node addContent.js');
} catch (e) {
  console.log('\n❌ Failed to clone repository. Make sure Git is installed and you have internet access.');
}
