#!/usr/bin/env node
const { execSync } = require('child_process');

try {
  console.log('Restoring v89 state from git...');
  
  // Reset all changes
  execSync('cd /vercel/share/v0-project && git checkout HEAD -- .', { stdio: 'inherit' });
  
  console.log('✓ v89 restored successfully');
} catch (error) {
  console.error('Error restoring:', error.message);
  process.exit(1);
}
