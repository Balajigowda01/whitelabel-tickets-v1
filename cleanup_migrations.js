const fs = require('fs');
const path = require('path');

const migrationsPath = path.join(__dirname, 'prisma', 'migrations');

if (fs.existsSync(migrationsPath)) {
    console.log(`Deleting ${migrationsPath}...`);
    fs.rmSync(migrationsPath, { recursive: true, force: true });
    console.log('Deleted successfully.');
} else {
    console.log('Path does not exist.');
}
