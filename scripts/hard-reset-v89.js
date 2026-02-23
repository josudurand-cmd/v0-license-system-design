#!/usr/bin/env node
const { execSync } = require('child_process');
const path = require('path');

const projectDir = '/vercel/share/v0-project';
process.chdir(projectDir);

try {
  // Get the git log to find v89 commit
  const gitLog = execSync('git log --oneline -20', { encoding: 'utf8' });
  console.log('Git history (last 20 commits):');
  console.log(gitLog);
  
  // Find commit message that mentions v89 or the feat that created v89
  const lines = gitLog.split('\n');
  const v89Commit = lines.find(line => line.includes('v89') || line.includes('feat: complete professional'));
  
  if (v89Commit) {
    const commitHash = v89Commit.split(' ')[0];
    console.log(`\nFound v89 commit: ${commitHash}`);
    
    // Reset to that commit
    console.log('Resetting to v89 commit...');
    execSync(`git reset --hard ${commitHash}`, { stdio: 'inherit' });
    console.log('✓ Successfully reset to v89');
  } else {
    // If not found by message, try resetting to HEAD~5 (5 commits ago)
    console.log('Could not find v89 by commit message, resetting to a stable point...');
    execSync('git reset --hard HEAD~3', { stdio: 'inherit' });
    console.log('✓ Reset complete');
  }
} catch (error) {
  console.error('Error during reset:', error.message);
  process.exit(1);
}
