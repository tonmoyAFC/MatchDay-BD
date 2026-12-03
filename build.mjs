import {mkdir,readFile,writeFile} from 'node:fs/promises';
await mkdir('dist/server',{recursive:true});
const html = await readFile('worker/index.html','utf8');
new Function(html.split('<script>')[1].split('</script>')[0]);
await writeFile('dist/server/index.js','const HTML = ' + JSON.stringify(html) + ';\n' + await readFile('worker/handler.mjs','utf8'));
