const fs = require('fs');
const path = require('path');

const directory = path.join(__dirname, 'frontend/src/pages');

function processDirectory(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;

      // Remove the VscChrome imports
      content = content.replace(/import\s*\{\s*VscChromeMinimize\s*,\s*VscChromeMaximize\s*,\s*VscChromeClose\s*\}\s*from\s*['"]react-icons\/vsc['"];?\n?/g, '');

      // Remove style={{ WebkitAppRegion: 'drag' }} and 'no-drag'
      content = content.replace(/style=\{\{\s*WebkitAppRegion:\s*['"](drag|no-drag)['"]\s*\}\}/g, '');
      
      // Some might have empty styles left over: <div className="..." >
      content = content.replace(/style=\{\{\s*\}\}/g, '');

      // Remove window control buttons
      const windowControlsRegex = /<div\s+className="flex\s+items-center\s+gap-1\s+text-gray-500"[^>]*>[\s\S]*?<button[^>]*><VscChromeMinimize[^>]*><\/button>[\s\S]*?<button[^>]*><VscChromeMaximize[^>]*><\/button>[\s\S]*?<button[^>]*><VscChromeClose[^>]*><\/button>[\s\S]*?<\/div>/g;
      content = content.replace(windowControlsRegex, '');
      
      // Also catch the specific header window controls in Compose/Inbox/Dashboard:
      const headerWindowControlsRegex = /<div\s+className="flex\s+items-center\s+gap-3\s+cursor-pointer\s+pl-4\s+border-l\s+border-slate-200"[^>]*>[\s\S]*?<button[^>]*><VscChromeMinimize[^>]*><\/button>[\s\S]*?<button[^>]*><VscChromeMaximize[^>]*><\/button>[\s\S]*?<button[^>]*><VscChromeClose[^>]*><\/button>[\s\S]*?<\/div>/g;
      content = content.replace(headerWindowControlsRegex, '');

      // Sometimes they are grouped differently
      const genericWindowControls = /<button[^>]*><VscChromeMinimize[^>]*><\/button>\s*<button[^>]*><VscChromeMaximize[^>]*><\/button>\s*<button[^>]*><VscChromeClose[^>]*><\/button>/g;
      content = content.replace(genericWindowControls, '');
      
      // Remove handleClose, handleMinimize, handleMaximize
      content = content.replace(/const\s+handle(Close|Minimize|Maximize)\s*=\s*\(\)\s*=>\s*\{[^}]*\};\n?/g, '');

      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

processDirectory(directory);
console.log('Cleanup complete.');
