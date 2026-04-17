import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import babel from '@babel/core';
import presetTypeScript from '@babel/preset-typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dirsToScan = [
  path.join(__dirname, 'server', 'src'),
  path.join(__dirname, 'src')
];

function processDirectory(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      const isTSX = fullPath.endsWith('.tsx');
      
      if (fullPath.endsWith('.d.ts')) {
         fs.unlinkSync(fullPath);
         continue;
      }
      
      const newPath = isTSX ? fullPath.replace('.tsx', '.jsx') : fullPath.replace('.ts', '.js');
      
      const result = babel.transformFileSync(fullPath, {
        presets: [
          [presetTypeScript, { isTSX, allExtensions: true }]
        ],
        filename: fullPath,
        retainLines: true,
      });

      if (result && result.code != null) {
        fs.writeFileSync(newPath, result.code);
        fs.unlinkSync(fullPath); 
        console.log(`Transpiled: ${newPath}`);
      }
    }
  }
}

const rootFiles = [
  path.join(__dirname, 'server', 'index.ts'),
  path.join(__dirname, 'server', 'app.ts'),
  path.join(__dirname, 'vite.config.ts')
];

for (const dir of dirsToScan) {
  processDirectory(dir);
}

for (const rootFile of rootFiles) {
   if (fs.existsSync(rootFile)) {
      const newPath = rootFile.replace('.ts', '.js');
      const result = babel.transformFileSync(rootFile, {
        presets: [
          [presetTypeScript, { isTSX: false, allExtensions: true }]
        ],
        filename: rootFile,
        retainLines: true,
      });
      if (result && result.code != null) {
        fs.writeFileSync(newPath, result.code);
        fs.unlinkSync(rootFile);
        console.log(`Transpiled: ${newPath}`);
      }
   }
}

console.log("Migration Complete.");
