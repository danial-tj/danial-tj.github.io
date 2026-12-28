import {cp,mkdir,readFile,rm} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const out=resolve(root,'dist');
// Only the generated dist directory inside this project may be replaced.
if(dirname(out)!==root)throw new Error('Build output must stay inside the project.');
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const files=[
  'index.html','src','vendor','assets/fonts','projects/ledgerlens',
  'assets/vancouver-geography-v2.png','assets/danial-subtle-stubble-v6.png',
  'assets/projects/concealed-captioning-preview.jpg',
  'assets/projects/aeropilot-preview.jpg','assets/projects/mood-preview.png',
  'assets/projects/market-indicators.jpg','assets/projects/cosmic-preview.png',
  'assets/projects/project-illustrations-v1.png'
];
for(const path of files){
  const destination=resolve(out,path);
  await mkdir(dirname(destination),{recursive:true});
  await cp(resolve(root,path),destination,{recursive:true});
}
for (const page of ['index.html','projects/ledgerlens/index.html']) {
  const html=await readFile(resolve(out,page),'utf8');
  for(const [,url] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#|\/)/i.test(url)) continue;
    const asset=url.split(/[?#]/)[0];
    await readFile(resolve(out,dirname(page),asset,asset.endsWith('/')?'index.html':''));
  }
}
console.log('Built standalone site in dist; entry-point assets verified.');
