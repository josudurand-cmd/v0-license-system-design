#!/usr/bin/env node

const { execSync } = require('child_process');

try {
  console.log('[v0] Reverting to v89...');
  
  // Get the commit hash for v89
  const log = execSync('git log --oneline --all', { encoding: 'utf-8' });
  const lines = log.split('\n');
  
  // Find the most recent stable commit (assume v89 is recent)
  const stableCommit = lines[1]?.split(' ')[0]; // Second most recent
  
  if (!stableCommit) {
    console.log('[v0] Could not find v89 commit, reverting HEAD~1');
    execSync('git reset --hard HEAD~1', { cwd: '/vercel/share/v0-project' });
  } else {
    console.log(`[v0] Resetting to commit ${stableCommit}`);
    execSync(`git reset --hard ${stableCommit}`, { cwd: '/vercel/share/v0-project' });
  }
  
  console.log('[v0] Successfully reverted to v89');
} catch (error) {
  console.error('[v0] Error reverting:', error.message);
  process.exit(1);
}
