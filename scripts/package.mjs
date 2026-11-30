import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const script = String.raw`import zipfile
from pathlib import Path
root=Path.cwd()
destination=root.parent
with zipfile.ZipFile(destination/'AibitSpace-hosting.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for file in sorted((root/'dist').rglob('*')):
        if file.is_file(): archive.write(file,file.relative_to(root/'dist'))
files=['package.json','package-lock.json','vite.config.js','jsconfig.json','index.html','README.md','ASSETS.md','.gitignore','.env.example']
with zipfile.ZipFile(destination/'AibitSpace-react-source.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root/name,Path('AibitSpace')/name)
    for directory in ['src','public','scripts','dist']:
        for file in sorted((root/directory).rglob('*')):
            if file.is_file(): archive.write(file,Path('AibitSpace')/file.relative_to(root))
print('Created AibitSpace-hosting.zip and AibitSpace-react-source.zip')`;
const result = spawnSync('python',['-c',script],{cwd:process.cwd(),encoding:'utf8',windowsHide:true});
if(result.status!==0)throw new Error(result.stderr||'Packaging failed.');
console.log(result.stdout.trim());
for(const name of ['AibitSpace-hosting.zip','AibitSpace-react-source.zip'])console.log(`${name}: ${fs.statSync(path.join('..',name)).size} bytes`);
