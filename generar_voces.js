/**
 * Generador opcional de paquete de voz natural para Osito Matt (./audio/).
 * Sin dependencias externas (Node.js 18+).
 *
 * Uso con API oficial (elige UNA):
 *   1) OpenAI:     $env:OPENAI_API_KEY="sk-..." ; node generar_voces.js
 *   2) Azure:      $env:AZURE_SPEECH_KEY="..." ; $env:AZURE_SPEECH_REGION="eastus" ; node generar_voces.js
 *   3) ElevenLabs: $env:ELEVENLABS_API_KEY="..." ; $env:ELEVENLABS_VOICE_ID="..." ; node generar_voces.js
 *   4) Gemini:     $env:GEMINI_API_KEY="..." ; node generar_voces.js
 *
 * Si grabaste tus propios archivos .mp3 / .m4a / .wav en ./audio/, solo ejecuta:
 *   node generar_voces.js --index
 */
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, 'audio');
fs.mkdirSync(OUT_DIR, { recursive: true });

function slugAudio(texto) {
  return String(texto ?? '')
    .toLocaleLowerCase('es')
    .replace(/ñ/g, 'ny')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const LETRAS = [
  ['A', 'a'], ['B', 'be'], ['C', 'ce'], ['D', 'de'], ['E', 'e'],
  ['F', 'efe'], ['G', 'ge'], ['H', 'hache'], ['I', 'i'], ['J', 'jota'],
  ['K', 'ka'], ['L', 'ele'], ['M', 'eme'], ['N', 'ene'], ['Ñ', 'eñe'],
  ['O', 'o'], ['P', 'pe'], ['Q', 'cu'], ['R', 'ere'], ['S', 'ese'],
  ['T', 'te'], ['U', 'u'], ['V', 'uve'], ['W', 'doble u'], ['X', 'equis'],
  ['Y', 'ye'], ['Z', 'zeta']
];

const PALABRAS = [
  'MAMÁ', 'PAPÁ', 'PAN', 'AGUA', 'MÁS', 'SÍ', 'NO', 'YO', 'SOL', 'QUIERO',
  'AUTO', 'BOLA', 'CASA', 'DADO', 'ERIZO', 'FLOR', 'GATO', 'HOJA', 'ISLA',
  'JUGO', 'KOALA', 'LUNA', 'MANO', 'NUBE', 'ÑANDÚ', 'OSO', 'PATO', 'QUESO',
  'RANA', 'SOPA', 'TAZA', 'UVA', 'VACA', 'WAFLE', 'TAXI', 'YOYO', 'ZORRO',
  'ESTRELLA'
];

const FRASES = [
  'MÁS AGUA', 'MÁS PAN', 'MAMÁ SÍ', 'YO NO', 'QUIERO AGUA',
  'QUIERO PAN', 'MUY BIEN', 'TODO ORDENADO', 'TOMA AIRE', 'SUELTA DESPACIO',
  'SOSTÉN', 'PAUSA CALMA', 'LISTO'
];

const CLIPS = [
  ...LETRAS.map(([l, nombre]) => ({ key: `letter:${slugAudio(l)}`, fileBase: `letter_${slugAudio(l)}`, text: nombre })),
  ...PALABRAS.map(w => ({ key: `word:${slugAudio(w)}`, fileBase: `word_${slugAudio(w)}`, text: w.toLocaleLowerCase('es') })),
  ...FRASES.map(f => ({ key: `phrase:${slugAudio(f)}`, fileBase: `phrase_${slugAudio(f)}`, text: f.toLocaleLowerCase('es') }))
];

function pcmToWav(pcmBuf, sampleRate = 24000, channels = 1, bitDepth = 16) {
  const byteRate = sampleRate * channels * (bitDepth / 8);
  const blockAlign = channels * (bitDepth / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitDepth, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

function reconstruirIndice(voiceLabel = '') {
  const files = {};
  const exts = ['.mp3', '.m4a', '.wav', '.ogg'];
  for (const clip of CLIPS) {
    const matchExt = exts.find(ext => fs.existsSync(path.join(OUT_DIR, clip.fileBase + ext)));
    if (matchExt) files[clip.key] = `./audio/${clip.fileBase}${matchExt}`;
  }
  const indexPath = path.join(OUT_DIR, 'index.json');
  fs.writeFileSync(indexPath, JSON.stringify({ version: 1, voice: voiceLabel, files }, null, 2));
  console.log(`Índice actualizado: ${Object.keys(files).length}/${CLIPS.length} audios en ${indexPath}`);
}

async function sintetizarConOpenAI(text) {
  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
      voice: process.env.OPENAI_TTS_VOICE || 'nova',
      input: text,
      instructions: 'Habla en español de Latinoamérica con voz muy cálida, dulce, tranquila y clara para un niño pequeño.'
    })
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}: ${await res.text()}`);
  return { ext: '.mp3', buf: Buffer.from(await res.arrayBuffer()) };
}

async function sintetizarConAzure(text) {
  const voice = process.env.AZURE_SPEECH_VOICE || 'es-MX-DaliaNeural';
  const region = process.env.AZURE_SPEECH_REGION;
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const ssml = `<speak version="1.0" xml:lang="es-MX"><voice name="${voice}">${esc}</voice></speak>`;
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3'
    },
    body: ssml
  });
  if (!res.ok) throw new Error(`Azure HTTP ${res.status}: ${await res.text()}`);
  return { ext: '.mp3', buf: Buffer.from(await res.arrayBuffer()) };
}

async function sintetizarConElevenLabs(text) {
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': process.env.ELEVENLABS_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      text,
      model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2',
      voice_settings: { stability: 0.72, similarity_boost: 0.80, style: 0.15 }
    })
  });
  if (!res.ok) throw new Error(`ElevenLabs HTTP ${res.status}: ${await res.text()}`);
  return { ext: '.mp3', buf: Buffer.from(await res.arrayBuffer()) };
}

async function sintetizarConGemini(text) {
  const key = process.env.GEMINI_API_KEY;
  const voice = process.env.GEMINI_TTS_VOICE || 'Aoede';
  const model = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Lee suavemente, despacio y con cariño en español de Latinoamérica: ${text}` }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } }
      }
    })
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const inline = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inline?.data) throw new Error('Gemini no devolvió audio.');
  const pcm = Buffer.from(inline.data, 'base64');
  return { ext: '.wav', buf: pcmToWav(pcm, 24000, 1, 16) };
}

async function main() {
  if (process.argv.includes('--index')) {
    reconstruirIndice('Audios propios');
    return;
  }

  let fn = null;
  let label = '';
  if (process.env.OPENAI_API_KEY) { fn = sintetizarConOpenAI; label = `OpenAI (${process.env.OPENAI_TTS_VOICE || 'nova'})`; }
  else if (process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION) { fn = sintetizarConAzure; label = `Azure (${process.env.AZURE_SPEECH_VOICE || 'es-MX-DaliaNeural'})`; }
  else if (process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID) { fn = sintetizarConElevenLabs; label = 'ElevenLabs'; }
  else if (process.env.GEMINI_API_KEY) { fn = sintetizarConGemini; label = `Gemini (${process.env.GEMINI_TTS_VOICE || 'Aoede'})`; }

  if (!fn) {
    console.log('Configura una clave oficial (OPENAI_API_KEY, AZURE_SPEECH_KEY+AZURE_SPEECH_REGION, ELEVENLABS_API_KEY+ELEVENLABS_VOICE_ID o GEMINI_API_KEY).');
    console.log('O coloca tus audios en ./audio/ y ejecuta: node generar_voces.js --index');
    reconstruirIndice('');
    return;
  }

  console.log(`Generando ${CLIPS.length} audios con ${label}...`);
  for (const clip of CLIPS) {
    const yaExiste = ['.mp3', '.m4a', '.wav', '.ogg'].some(ext => fs.existsSync(path.join(OUT_DIR, clip.fileBase + ext)));
    if (yaExiste) continue;
    const { ext, buf } = await fn(clip.text);
    fs.writeFileSync(path.join(OUT_DIR, clip.fileBase + ext), buf);
    console.log(`  ✓ ${clip.fileBase}${ext} ("${clip.text}")`);
  }
  reconstruirIndice(label);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
