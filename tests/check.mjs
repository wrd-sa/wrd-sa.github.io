// Syntax check for every inline <script> in index.html and for sw.js (guide §23: node --check before each deploy)
import {readFileSync,writeFileSync,mkdtempSync} from 'fs';import {execFileSync} from 'child_process';import {join} from 'path';import {tmpdir} from 'os';
const html=readFileSync('index.html','utf8');const dir=mkdtempSync(join(tmpdir(),'wm-'));let i=0,bad=0;
for(const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)){const f=join(dir,`s${i++}.js`);writeFileSync(f,m[1]);
 try{execFileSync('node',['--check',f],{stdio:'pipe'})}catch(e){bad++;console.error(`inline script #${i} failed:\n`+e.stderr)}}
try{execFileSync('node',['--check','sw.js'],{stdio:'pipe'})}catch(e){bad++;console.error('sw.js failed:\n'+e.stderr)}
JSON.parse(readFileSync('manifest.webmanifest','utf8'));
const v=(readFileSync('sw.js','utf8').match(/VERSION='([^']+)'/)||[])[1];if(!v){bad++;console.error('sw.js VERSION missing')}
console.log(`checked ${i} inline scripts + sw.js (${v}) + manifest: ${bad?'FAILED':'OK'}`);process.exit(bad?1:0);
