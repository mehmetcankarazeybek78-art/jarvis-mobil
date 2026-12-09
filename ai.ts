import { initLlama, LlamaContext } from 'llama.rn';
import { initWhisper, WhisperContext } from 'whisper.rn';
import * as Speech from 'expo-speech';
import { PermissionsAndroid, Platform } from 'react-native';
import { QWEN, WHISPER, SYSTEM_PROMPT } from './config';
import { pathOf } from './models';
import { recentMessages, recentNotes, saveMessage, saveNote } from './db';

let llm: LlamaContext | null = null;
let stt: WhisperContext | null = null;

export async function loadModels() {
  llm = await initLlama({ model: pathOf(QWEN.file), n_ctx: 2048, n_gpu_layers: 0 });
  stt = await initWhisper({ filePath: pathOf(WHISPER.file) });
}

export async function ask(userText: string, onToken?: (t: string) => void): Promise<string> {
  if (!llm) throw new Error('Model yüklenmedi');
  // Hafıza: "not:" veya "hatırla:" ile başlayan cümleleri kaydet
  const m = userText.match(/^(not|hatırla)\s*:\s*(.+)$/i);
  if (m) {
    await saveNote(m[2]);
    const ok = 'Tamam, kaydettim.';
    await saveMessage('user', userText);
    await saveMessage('assistant', ok);
    return ok;
  }
  const notes = await recentNotes();
  const history = await recentMessages();
  const system = SYSTEM_PROMPT + (notes.length ? '\nKullanıcı notları:\n- ' + notes.join('\n- ') : '');
  const messages = [
    { role: 'system', content: system },
    ...history.map((h) => ({ role: h.role, content: h.text })),
    { role: 'user', content: userText },
  ];
  const res = await llm.completion(
    { messages, n_predict: 256, temperature: 0.7 },
    (d) => onToken?.(d.token)
  );
  const text = res.text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  await saveMessage('user', userText);
  await saveMessage('assistant', text);
  return text;
}

export function speak(text: string) {
  Speech.stop();
  Speech.speak(text, { language: 'tr-TR' });
}

export async function startListening(onText: (t: string) => void): Promise<() => void> {
  if (!stt) throw new Error('Whisper yüklenmedi');
  if (Platform.OS === 'android') {
    const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
    if (r !== PermissionsAndroid.RESULTS.GRANTED) throw new Error('Mikrofon izni verilmedi');
  }
  const { stop, subscribe } = await stt.transcribeRealtime({
    language: 'tr',
    realtimeAudioSec: 30,
    realtimeAudioSliceSec: 10,
  });
  subscribe((e: any) => onText((e?.data?.result ?? '').trim()));
  return stop;
}
