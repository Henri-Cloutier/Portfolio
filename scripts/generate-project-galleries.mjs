import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(scriptDirectory, '..');
const projectsDirectory = path.join(projectDirectory, 'public', 'projects');
const supportedImageExtensions = new Set([
  '.apng',
  '.avif',
  '.bmp',
  '.gif',
  '.ico',
  '.jpeg',
  '.jpg',
  '.png',
  '.svg',
  '.webp',
]);

async function readCaptions(galleryDirectory) {
  let contents;
  try {
    contents = await readFile(path.join(galleryDirectory, 'captions.json'), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return {};
    }

    throw error;
  }

  const parsedCaptions = JSON.parse(contents);
  if (
    typeof parsedCaptions !== 'object' ||
    parsedCaptions === null ||
    Array.isArray(parsedCaptions)
  ) {
    throw new Error(`Captions file in "${galleryDirectory}" must contain a JSON object.`);
  }

  const captions = {};
  for (const [filename, value] of Object.entries(parsedCaptions)) {
    if (
      typeof value !== 'object' ||
      value === null ||
      Array.isArray(value) ||
      ('fr' in value && typeof value.fr !== 'string') ||
      ('en' in value && typeof value.en !== 'string')
    ) {
      throw new Error(`Captions for "${filename}" must have optional string values for "fr" and "en".`);
    }

    captions[filename] = {
      fr: value.fr ?? '',
      en: value.en ?? '',
    };
  }

  return captions;
}

const projectFiles = await readdir(projectsDirectory, { withFileTypes: true });
const projectSlugs = new Set(
  projectFiles
    .filter((entry) => entry.isFile() && /^[a-z0-9-]+(?:\.en)?\.md$/.test(entry.name))
    .map((entry) => entry.name.replace(/(?:\.en)?\.md$/, '')),
);

for (const projectSlug of projectSlugs) {
  const galleryDirectory = path.join(projectsDirectory, projectSlug);
  const captions = await readCaptions(galleryDirectory);
  const directoryEntries = await readdir(galleryDirectory, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') {
      return [];
    }

    throw error;
  });
  const images = directoryEntries
    .filter(
      (entry) =>
        entry.isFile() && supportedImageExtensions.has(path.extname(entry.name).toLowerCase()),
    )
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((entry) => ({
      path: `projects/${projectSlug}/${encodeURIComponent(entry.name)}`,
      alt: path.parse(entry.name).name.replace(/[-_]+/g, ' ').trim(),
      descriptions: captions[entry.name] ?? { fr: '', en: '' },
    }));

  await mkdir(galleryDirectory, { recursive: true });
  await writeFile(
    path.join(galleryDirectory, 'gallery.json'),
    `${JSON.stringify({ images }, null, 2)}\n`,
    'utf8',
  );
}

console.log(`Generated galleries for ${projectSlugs.size} projects.`);
