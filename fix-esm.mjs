import fs from 'fs';
import path from 'path';

function traverse(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Fix imports missing .js
      content = content.replace(/from\s+['"](\..*?)(?<!\.js)['"]/g, "from '$1.js'");
      content = content.replace(/import\s+['"](\..*?)(?<!\.js)['"]/g, "import '$1.js'");

      // Fix __dirname
      if (content.includes('__dirname')) {
         content = "import { fileURLToPath } from 'url';\nimport { dirname } from 'path';\nconst __filename = fileURLToPath(import.meta.url);\nconst __dirname = dirname(__filename);\n\n" + content;
      }
      
      fs.writeFileSync(fullPath, content);
    }
  }
}

traverse('./server/src');
console.log('Appended .js to all local imports and shimmed __dirname!');
