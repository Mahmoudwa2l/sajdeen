const fs = require('fs');
const path = require('path');

const targetDirs = ['src/components', 'src/screens'];

targetDirs.forEach((dir) => {
  const absoluteDir = path.resolve(dir);
  const files = fs.readdirSync(absoluteDir);

  files.forEach((file) => {
    if (file.endsWith('.js') && !file.endsWith('.styles.js') && file !== 'index.js') {
      const componentName = file.replace('.js', '');
      const componentFolder = path.join(absoluteDir, componentName);

      // Skip if it's already a folder (though we just listed files)
      if (fs.existsSync(componentFolder) && fs.lstatSync(componentFolder).isDirectory()) {
         return;
      }

      console.log(`Processing ${componentName}...`);

      // Create folder
      fs.mkdirSync(componentFolder, { recursive: true });

      const oldPath = path.join(absoluteDir, file);
      const newPath = path.join(componentFolder, file);

      // Move main file
      fs.renameSync(oldPath, newPath);

      // Move style file if exists
      const styleFile = `${componentName}.styles.js`;
      const oldStylePath = path.join(absoluteDir, styleFile);
      const newStylePath = path.join(componentFolder, styleFile);
      if (fs.existsSync(oldStylePath)) {
        fs.renameSync(oldStylePath, newStylePath);
      }

      // Create index.js
      const indexPath = path.join(componentFolder, 'index.js');
      fs.writeFileSync(indexPath, `export { default } from './${componentName}';\n`);

      // Update imports in the moved file
      let content = fs.readFileSync(newPath, 'utf8');

      // Update ../ to ../../
      content = content.replace(/from '\.\.\//g, "from '../../");
      content = content.replace(/from "\.\.\//g, 'from "../../');

      // Update ./ to ../
      // Be careful: don't update ./ComponentName.styles
      // We only want to update imports to OTHER components/files
      // Negative lookahead for the component name itself or styles
      const stylePattern = new RegExp(`./${componentName}\\.styles`, 'g');
      // Temporarily mask the style import
      const mask = "##STYLE_IMPORT##";
      content = content.replace(stylePattern, mask);

      content = content.replace(/from '\.\//g, "from '../");
      content = content.replace(/from "\.\//g, 'from "../');

      // Unmask
      content = content.replace(new RegExp(mask, 'g'), `./${componentName}.styles`);

      fs.writeFileSync(newPath, content);
    }
  });
});
