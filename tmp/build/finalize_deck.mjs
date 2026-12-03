import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';

const workspaceDir = process.cwd();
const skillDir = 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/plugins/openai-primary-runtime/plugins/presentations/skills/presentations';
const candidatePath = path.resolve('tmp/draft/Company Profile - Phuong Nam refreshed.pptx');
const finalPath = path.resolve('output/Company Profile - Phuong Nam refreshed v3.pptx');
const sourcePath = path.resolve('tmp/fixed.pptx');
await fs.mkdir(path.dirname(finalPath), { recursive: true });
const referenceBytes = await fs.readFile(sourcePath);
const referenceSha256 = createHash('sha256').update(referenceBytes).digest('hex');
const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, 'container_tools/artifact_tool_utils.mjs')).href);
const result = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath,
  pythonExecutable: 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe',
  integrityValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs: [
    '--expected-slide-size-emu', '12192000,6858000', '--cover-role', 'preserve',
    ...Array.from({ length: 13 }, (_, i) => ['--approved-heading-slide', String(i + 2)]).flat(),
  ],
  requestedSlideCount: 14,
  fontPolicy: { basis: 'reference', families: ['Aptos'], referencePath: sourcePath, referenceSha256 },
  sourcePresentationPath: sourcePath,
  verifyArtifactToolImport: true,
  receiptPath: path.resolve('tmp/draft/validation-v3.json'),
});
console.log(JSON.stringify(result, null, 2));
