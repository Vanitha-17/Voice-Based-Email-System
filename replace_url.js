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
      
      if (content.includes('http://localhost:5000')) {
        // We will replace string literals 'http://localhost:5000/api/...'
        // with \`\${import.meta.env.VITE_API_URL}/api/...\`
        
        // This regex looks for 'http://localhost:5000' or "http://localhost:5000" or `http://localhost:5000`
        // Since we want to use template literals, we replace the exact string usage.
        
        // A safer way is to assign a const at the top or replace it inline.
        // Let's replace 'http://localhost:5000' with import.meta.env.VITE_API_URL
        
        // Example: fetch('http://localhost:5000/api/users/login')
        // Becomes: fetch(`${import.meta.env.VITE_API_URL}/api/users/login`)
        
        // Regex to match 'http://localhost:5000...' or "http://localhost:5000..."
        const regex1 = /'http:\/\/localhost:5000([^']*)'/g;
        content = content.replace(regex1, '`${import.meta.env.VITE_API_URL}$1`');
        
        const regex2 = /"http:\/\/localhost:5000([^"]*)"/g;
        content = content.replace(regex2, '`${import.meta.env.VITE_API_URL}$1`');

        // Regex for backticks `http://localhost:5000...`
        const regex3 = /`http:\/\/localhost:5000([^`]*)`/g;
        content = content.replace(regex3, '`${import.meta.env.VITE_API_URL}$1`');
        
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

processDirectory(srcDirectory);
console.log('Frontend API URLs updated.');
