// Usage: node convert.js <srcDir> <outDir>
const fs = require('fs'), path = require('path'), vm = require('vm');
const [src, out] = process.argv.slice(2);
const files = ['data-sutras.js','data-concepts.js','data-concepts-en.js','data-gloss.js','data-quiz.js'];
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), ctx, { filename: f });
const YS = ctx.window.YS;
console.log('keys:', Object.keys(YS));
fs.mkdirSync(out, { recursive: true });
const head = '/* 由 yoga-sutra-tool/dist 数据自动转换，请勿手改；重新生成：node convert.js */\n';
const groups = {
  'sutras.js': { data: YS.data },
  'concepts.js': { concepts: YS.concepts, terms: YS.terms, conceptsEn: YS.conceptsEn, termsEn: YS.termsEn },
  'gloss.js': { gloss: YS.gloss },
  'quiz.js': { quiz: YS.quiz },
};
for (const [name, obj] of Object.entries(groups)) {
  const body = Object.entries(obj).map(([k, v]) => `exports.${k} = ${JSON.stringify(v)};`).join('\n');
  fs.writeFileSync(path.join(out, name), head + body + '\n');
}
console.log('sutras', YS.data.sutras.length, 'concepts', YS.concepts.length, YS.conceptsEn.length,
  'terms', YS.terms.length, YS.termsEn.length, 'gloss', Object.keys(YS.gloss).length, 'quiz', YS.quiz.length);
