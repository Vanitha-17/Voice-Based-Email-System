const fs = require('fs');
const path = require('path');

const srcDirectory = path.join(__dirname, 'frontend/src');

function processDirectory(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      if (content.includes('import.meta.env.VITE_API_URL')) {
        // Regex to match `${import.meta.env.VITE_API_URL}/api/...`
        const regex1 = /`\$\{import\.meta\.env\.VITE_API_URL\}([^`]*)`/g;
        content = content.replace(regex1, "'http://localhost:5000$1'");
        
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Reverted: ${fullPath}`);
      }
    }
  }
}

processDirectory(srcDirectory);
console.log('Frontend API URLs reverted to localhost.');
