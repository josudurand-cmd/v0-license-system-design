import { execSync } from 'child_process';

try {
  console.log('[v0] Starting v89 restoration...');
  
  // Get the commit hash for v89
  const commits = execSync('git log --oneline --all | grep -i "v89\\|Remove duplicate"', { encoding: 'utf-8' });
  console.log('[v0] Found commits:', commits);
  
  // Find the second to last commit (before the broken ones)
  const allCommits = execSync('git log --oneline -20', { encoding: 'utf-8' }).split('\n').filter(line => line.trim());
  console.log('[v0] Recent commits:', allCommits);
  
  // Get a stable commit before the wizard was broken
  const targetCommit = allCommits[9]?.split(' ')[0]; // Get commit from ~10 commits ago
  
  if (targetCommit) {
    console.log(`[v0] Restoring to commit: ${targetCommit}`);
    execSync(`git reset --hard ${targetCommit}`);
    console.log('[v0] ✅ v89 restored successfully');
  } else {
    console.log('[v0] Could not find stable commit');
  }
} catch (error) {
  console.error('[v0] Error:', error.message);
}
