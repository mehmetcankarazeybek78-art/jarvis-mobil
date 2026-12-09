import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet,
  KeyboardAvoidingView, Platform, SafeAreaView, StatusBar,
} from 'react-native';
import { initDb } from './src/db';
import { QWEN, WHISPER } from './src/config';
import { download, has } from './src/models';
import { ask, loadModels, speak, startListening } from './src/ai';

type Msg = { id: string; role: 'user' | 'assistant'; text: string };

export default function App() {
  const [status, setStatus] = useState('Başlatılıyor...');
  const [ready, setReady] = useState(false);
  const [needDownload, setNeedDownload] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const stopRef = useRef<null | (() => void)>(null);
  const heard = useRef('');

  useEffect(() => {
    (async () => {
      await initDb();
      if ((await has(QWEN.file)) && (await has(WHISPER.file))) await boot();
      else { setNeedDownload(true); setStatus('Modeller indirilmedi.'); }
    })().catch((e) => setStatus('Hata: ' + e.message));
  }, []);

  async function boot() {
    setStatus('Modeller yükleniyor...');
    await loadModels();
    setReady(true); setNeedDownload(false); setStatus('Hazır. İnternet olmadan da çalışır.');
  }

  async function downloadAll() {
    try {
      for (const m of [QWEN, WHISPER]) {
        if (await has(m.file)) continue;
        await download(m.file, m.url, (p) => setStatus(`${m.file} indiriliyor: %${Math.round(p * 100)}`));
      }
      await boot();
    } catch (e: any) { setStatus('Hata: ' + e.message); }
  }

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy || !ready) return;
    setBusy(true); setInput('');
    const aid = 'a' + Date.now();
    setMsgs((p) => [...p, { id: 'u' + Date.now(), role: 'user', text: t }, { id: aid, role: 'assistant', text: '' }]);
    try {
      const reply = await ask(t, (tok) =>
        setMsgs((p) => p.map((m) => (m.id === aid ? { ...m, text: m.text + tok } : m)))
      );
      setMsgs((p) => p.map((m) => (m.id === aid ? { ...m, text: reply } : m)));
      speak(reply);
    } catch (e: any) { setStatus('Hata: ' + e.message); }
    setBusy(false);
  }

  async function toggleMic() {
    try {
      if (listening) {
        stopRef.current?.(); setListening(false);
        const t = heard.current; heard.current = '';
        if (t) send(t);
        return;
      }
      heard.current = '';
      stopRef.current = await startListening((t) => { heard.current = t; setInput(t); });
      setListening(true);
    } catch (e: any) { setStatus('Hata: ' + e.message); }
  }

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" />
      <Text style={s.title}>JARVIS</Text>
      <Text style={s.status}>{status}</Text>
      {needDownload && (
        <TouchableOpacity style={s.btn} onPress={downloadAll}>
          <Text style={s.btnT}>Modelleri indir (Qwen + Whisper)</Text>
        </TouchableOpacity>
      )}
      <FlatList
        style={{ flex: 1 }} data={msgs} keyExtractor={(m) => m.id}
        renderItem={({ item }) => (
          <View style={[s.bubble, item.role === 'user' ? s.user : s.bot]}>
            <Text style={s.msg}>{item.text || '...'}</Text>
          </View>
        )}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.row}>
          <TextInput
            style={s.input} value={input} onChangeText={setInput}
            placeholder={listening ? 'Dinliyorum...' : 'Yaz veya mikrofona bas'}
            placeholderTextColor="#789" onSubmitEditing={() => send(input)}
          />
          <TouchableOpacity style={[s.mic, listening && { backgroundColor: '#c0392b' }]} onPress={toggleMic}>
            <Text style={s.btnT}>{listening ? 'Dur' : 'Mik'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.mic} onPress={() => send(input)}>
            <Text style={s.btnT}>Gönder</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b1410', padding: 12 },
  title: { color: '#b6ff5c', fontSize: 28, fontWeight: '800' },
  status: { color: '#8fa89a', marginBottom: 8 },
  btn: { backgroundColor: '#b6ff5c', padding: 12, borderRadius: 10, marginBottom: 8 },
  btnT: { color: '#0b1410', fontWeight: '700', textAlign: 'center' },
  bubble: { padding: 10, borderRadius: 12, marginVertical: 4, maxWidth: '85%' },
  user: { backgroundColor: '#1f3a2c', alignSelf: 'flex-end' },
  bot: { backgroundColor: '#16231c', alignSelf: 'flex-start' },
  msg: { color: '#e8f5ee', fontSize: 16 },
  row: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingTop: 8 },
  input: { flex: 1, backgroundColor: '#16231c', color: '#fff', borderRadius: 10, padding: 10 },
  mic: { backgroundColor: '#b6ff5c', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 10 },
});
