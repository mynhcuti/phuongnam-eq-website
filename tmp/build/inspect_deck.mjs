import fs from 'node:fs/promises';
import { installNode } from '@oai/granola/node';
import { Presentation } from '@oai/artifact-tool';

installNode();
const deck = await Presentation.load('tmp/fixed.pptx');
console.log('SLIDES', deck.slides.items.length);
const snapshot = await deck.inspect({
  select: '$.slides[*]',
  include: ['id', 'index', 'elements.id', 'elements.name', 'elements.text', 'elements.position'],
});
console.log(JSON.stringify(snapshot, null, 2));
await fs.mkdir('tmp/review-before', { recursive: true });
for (const index of [3, 9, 13]) {
  const slide = deck.slides.getItem(index);
  const png = await deck.export({ slide, format: 'png', scale: 1.2 });
  await fs.writeFile(`tmp/review-before/slide-${index + 1}.png`, new Uint8Array(await png.arrayBuffer()));
}
