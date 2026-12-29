import * as es from 'esbuild'; import fs from 'fs';
const entry = process.argv[2] || 'src/main.js', out = process.argv[3] || 'dist/index.html', min = !process.argv.includes('--dev');
const r = await es.build({ entryPoints: [entry], bundle: true, minify: min, write: false, format: 'iife', target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
let html = fs.existsSync('src/index.html') ? fs.readFileSync('src/index.html', 'utf8') : '<!doctype html><meta charset=utf8><style>body{margin:0;overflow:hidden}</style><body>/*JS*/';
const F = n => fs.readFileSync(`node_modules/@fontsource/balsamiq-sans/files/balsamiq-sans-${n}-700-normal.woff2`).toString('base64');
html = html.replace('/*CSS*/', () => fs.existsSync('src/style.css') ? fs.readFileSync('src/style.css', 'utf8') : '').replace('%CYR%', () => F('cyrillic')).replace('%LAT%', () => F('latin')).replace('/*JS*/', () => `<script>${js}</script>`);
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(out, html); console.log(out, (html.length / 1024 | 0) + ' KB');
