import fs from 'fs';
import path from 'path';

function traverse(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Remove .tsx and .ts from import paths (Vite resolves without extension)
      content = content.replace(/from\s+['"]([^'"]*?)\.tsx['"]/g, "from '$1'");
      content = content.replace(/from\s+['"]([^'"]*?)\.ts['"]/g, "from '$1'");
      content = content.replace(/import\s+['"]([^'"]*?)\.tsx['"]/g, "import '$1'");
      content = content.replace(/import\s+['"]([^'"]*?)\.ts['"]/g, "import '$1'");
      
      fs.writeFileSync(fullPath, content);
    }
  }
}

// Fix frontend src files
traverse('./src');
console.log('Fixed all .tsx/.ts extension imports in /src!');
