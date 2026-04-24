const fs = require('fs');
const path = require('path');

const gitPath = path.join(__dirname, '.git');

if (fs.existsSync(gitPath)) {
    console.log(`Deleting ${gitPath}...`);
    fs.rmSync(gitPath, { recursive: true, force: true });
    console.log('Git history purged successfully.');
} else {
    console.log('No .git directory found.');
}
