/**
 * Asset, Practice Schema & Security Validator — Intellia360 Grade 4, Module 1
 *
 * Usage:
 *   node scripts/validate_assets.js
 *   node scripts/validate_assets.js --strict-audio
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRACTICE_WORLDS } from '../src/data/practiceWorlds/index.js';
import { validatePracticeSuite } from '../src/data/schemas.js';
import { AUDIO_MANIFEST, AUDIO_MANIFEST_LIST } from '../src/data/audioManifest.js';
import { IMAGE_MANIFEST } from '../src/data/imageManifest.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const strictAudio = process.argv.includes('--strict-audio');

async function existsNonEmpty(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > 0;
  } catch {
    return false;
  }
}

async function scanForLeakedKeys(dir) {
  const leaks = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.env') {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      leaks.push(...(await scanForLeakedKeys(fullPath)));
    } else if (/\.(js|jsx|json|md|html|css|example)$/i.test(entry.name)) {
      const content = await fs.readFile(fullPath, 'utf8');
      if (/sk_[a-f0-9]{20,}/i.test(content)) {
        leaks.push(fullPath);
      }
    }
  }
  return leaks;
}

async function main() {
  const errors = [];

  // 1. Practice 10 worlds x 10 questions check
  const practiceCheck = validatePracticeSuite(PRACTICE_WORLDS);
  if (!practiceCheck.valid) {
    errors.push(...practiceCheck.errors);
  }

  // 2. Every question's audioQuestion & audioHint must exist in AUDIO_MANIFEST
  for (const world of PRACTICE_WORLDS) {
    for (const q of world.questions) {
      if (!AUDIO_MANIFEST[q.audioQuestion]) {
        errors.push(`Missing AUDIO_MANIFEST entry for question audio: ${q.audioQuestion}`);
      }
      if (!AUDIO_MANIFEST[q.audioHint]) {
        errors.push(`Missing AUDIO_MANIFEST entry for hint audio: ${q.audioHint}`);
      }
      if (q.imageId && !IMAGE_MANIFEST[q.imageId]) {
        errors.push(`Missing IMAGE_MANIFEST entry "${q.imageId}" referenced by ${q.id}`);
      }
    }
  }

  // 3. Image files on disk & hitbox coordinate bounds
  let imagesPresent = 0;
  for (const img of Object.values(IMAGE_MANIFEST)) {
    const fullImg = path.join(PUBLIC_DIR, img.path.replace(/^\//, ''));
    if (await existsNonEmpty(fullImg)) {
      imagesPresent += 1;
    } else {
      errors.push(`Missing image file on disk: ${img.path}`);
    }
    if (Array.isArray(img.regions)) {
      for (const r of img.regions) {
        const { x, y, width, height } = r.coords;
        if (
          x < 0 ||
          y < 0 ||
          x + width > img.viewBox.width ||
          y + height > img.viewBox.height
        ) {
          errors.push(`Hitbox ${r.id} exceeds image ${img.id} viewBox bounds`);
        }
      }
    }
  }

  // 4. Audio MP3 coverage check
  let audioPresent = 0;
  const missingAudio = [];
  for (const clip of AUDIO_MANIFEST_LIST) {
    const fullAudio = path.join(PUBLIC_DIR, clip.path.replace(/^\//, ''));
    if (await existsNonEmpty(fullAudio)) {
      audioPresent += 1;
    } else {
      missingAudio.push(clip.path);
    }
  }

  if (strictAudio && missingAudio.length > 0) {
    errors.push(`${missingAudio.length} MP3 audio files are missing under public/assets/audio/`);
  }

  // 5. Security check: no leaked API keys
  const leakedFiles = await scanForLeakedKeys(ROOT_DIR);
  if (leakedFiles.length > 0) {
    errors.push(`Potential API key leaked in: ${leakedFiles.join(', ')}`);
  }

  console.log('=== Intellia360 Asset & Practice Validation Report ===');
  console.log(`Practice Worlds: ${PRACTICE_WORLDS.length} | Questions: ${practiceCheck.totalQuestions}`);
  console.log(`Images Present: ${imagesPresent} / ${Object.keys(IMAGE_MANIFEST).length}`);
  console.log(`Audio Manifest Clips: ${AUDIO_MANIFEST_LIST.length} | MP3s Generated on Disk: ${audioPresent}`);
  console.log(`Security Key Scan: ${leakedFiles.length === 0 ? 'CLEAN (0 leaks)' : 'FAILED'}`);

  if (errors.length > 0) {
    console.error('\nValidation Errors:');
    for (const err of errors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }

  console.log('\nValidation PASSED!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
