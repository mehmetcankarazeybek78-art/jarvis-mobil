// İndirme bağlantıları. İndirme hata verirse sadece burayı değiştir.
// Qwen: telefonun yeterliyse daha büyük bir GGUF (Q4_K_M) bağlantısı koyabilirsin.
export const QWEN = {
  file: 'qwen.gguf',
  url: 'https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/resolve/main/Qwen3-0.6B-Q4_K_M.gguf',
};
// Whisper: çok dilli model (Türkçe için "base"; hızlı olsun istersen ggml-tiny-q5_1.bin)
export const WHISPER = {
  file: 'whisper.bin',
  url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base-q5_1.bin',
};
export const SYSTEM_PROMPT =
  'Sen JARVIS adında, telefonda çalışan kısa ve net konuşan bir Türkçe asistansın. /no_think';
