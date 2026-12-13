/**
 * Offline ElevenLabs MP3 Narration Generator — Intellia360 Grade 4, Module 1
 *
 * Reads ELEVENLABS_API_KEY from .env (never committed or bundled into browser).
 * Voice ID: Xb7hH8MSUJpSbSDYk0k2
 *
 * Usage:
 *   node scripts/generate_audio.js --dry-run
 *   node scripts/generate_audio.js --skip-existing
 *   node scripts/generate_audio.js --only=practice
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { AUDIO_MANIFEST_LIST } from '../src/data/audioManifest.js';
import { ELEVENLABS_VOICE_ID } from '../src/data/schemas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

dotenv.config({ path: path.join(ROOT_DIR, '.env.local') });
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const skipExisting = args.includes('--skip-existing');
const onlyFlag = args.find((a) => a.startsWith('--only='));
const onlyPhase = onlyFlag ? onlyFlag.split('=')[1] : null;

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID || ELEVENLABS_VOICE_ID;
const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';

const targets = onlyPhase
  ? AUDIO_MANIFEST_LIST.filter((entry) => entry.phase === onlyPhase)
  : AUDIO_MANIFEST_LIST;

async function fileExistsNonEmpty(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > 0;
  } catch {
    return false;
  }
}

async function generateClip(entry) {
  const destPath = path.join(PUBLIC_DIR, entry.path.replace(/^\//, ''));
  await fs.mkdir(path.dirname(destPath), { recursive: true });

  if (skipExisting && (await fileExistsNonEmpty(destPath))) {
    return { status: 'skipped', id: entry.id, destPath };
  }

  if (isDryRun) {
    return { status: 'dry-run', id: entry.id, destPath };
  }

  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: entry.text,
      model_id: modelId,
      voice_settings: {
        stability: 0.58,
        similarity_boost: 0.78,
        style: 0.15,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`ElevenLabs HTTP ${response.status} for ${entry.id}: ${errText}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(destPath, buffer);
  return { status: 'generated', id: entry.id, destPath, bytes: buffer.length };
}

async function main() {
  console.log(`Intellia360 Audio Generator — ${targets.length} clips queued (Voice: ${voiceId})`);

  if (!isDryRun && (!apiKey || apiKey === 'YOUR_API_KEY')) {
    console.error(
      'ERROR: ELEVENLABS_API_KEY is not configured in Grade_4/Module_1/.env (still missing or set to YOUR_API_KEY).'
    );
    console.error('Copy .env.example to .env, add your private ElevenLabs API key, then re-run.');
    process.exit(1);
  }

  let generated = 0;
  let skipped = 0;

  for (const entry of targets) {
    const res = await generateClip(entry);
    if (res.status === 'generated') {
      generated += 1;
      console.log(`[OK] ${res.id} (${res.bytes} bytes)`);
    } else if (res.status === 'skipped') {
      skipped += 1;
    } else {
      console.log(`[DRY-RUN] ${res.id} -> ${entry.path}`);
    }
  }

  console.log(`Done. Generated: ${generated}, Skipped: ${skipped}, Total queued: ${targets.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
