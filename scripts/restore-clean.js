#!/usr/bin/env node
const { execSync } = require('child_process');

try {
  // Get current git log to find v89
  const log = execSync('git log --oneline -20', { cwd: '/vercel/share/v0-project', encoding: 'utf-8' });
  console.log('Recent commits:\n', log);
  
  // Hard reset to HEAD (latest commit on this branch)
  execSync('git checkout .', { cwd: '/vercel/share/v0-project', stdio: 'inherit' });
  console.log('✓ Restored all files to git state');
  
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
