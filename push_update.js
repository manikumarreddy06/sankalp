const { execSync } = require('child_process');
const path = require('path');

const repoPath = path.join(__dirname, '..', 'telugu-bhakti-assets');

console.log('Configuring Git...');
try {
  execSync('git config user.email "sankalp@app.com"', { cwd: repoPath });
  execSync('git config user.name "Sankalp App"', { cwd: repoPath });
  console.log('✓ Git configured successfully.');
} catch (e) {
  console.log('✗ Failed to configure Git.', e.message);
}

console.log('\nPushing updates to GitHub...');
try {
  execSync('git add content.json', { cwd: repoPath });
  
  // Ignore error if there's nothing to commit
  try {
    execSync('git commit -m "add image updates"', { cwd: repoPath });
  } catch(e) {}
  
  execSync('git push origin main', { cwd: repoPath, stdio: 'inherit' });
  console.log('\n✅ SUCCESS! The update has been pushed to GitHub.');
  console.log('Your new images will appear in the app in 2-3 minutes.');
} catch (e) {
  console.log('\n✗ Failed to push.', e.message);
}
