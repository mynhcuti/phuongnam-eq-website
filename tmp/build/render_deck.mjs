import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const helperUrl = pathToFileURL('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/plugins/openai-primary-runtime/plugins/presentations/skills/presentations/container_tools/runtime_helpers.mjs').href;
const { importRuntimeModule } = await import(helperUrl);
const { PresentationFile, FileBlob } = await importRuntimeModule('@oai/artifact-tool');
const input = path.resolve('output/Company Profile - Phuong Nam refreshed v3.pptx');
const deck = await PresentationFile.importPptx(await FileBlob.load(input));
const outDir = path.resolve('tmp/rendered-v3');
await fs.mkdir(outDir, { recursive: true });
for (let index = 0; index < deck.slides.items.length; index++) {
  if (![3, 9, 13].includes(index)) continue;
  const slide = deck.slides.getItem(index);
  const png = await deck.export({ slide, format: 'png', scale: 1.5 });
  await fs.writeFile(path.join(outDir, `slide-${index + 1}.png`), new Uint8Array(await png.arrayBuffer()));
}
const montage = await deck.export({ format: 'webp', montage: true, scale: 1 });
await fs.writeFile(path.join(outDir, 'montage.webp'), new Uint8Array(await montage.arrayBuffer()));
console.log('rendered', deck.slides.items.length, 'slides to', outDir);
