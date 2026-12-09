# JARVIS Mobile

Telefonda yerel çalışan sesli asistan: ses → Whisper → Qwen → ses, hafıza SQLite'ta.

## Kurulum (Codespaces veya bilgisayar terminali)

1. `npm install`
2. `npx expo install --fix`   (sürümleri birbiriyle uyumlu yapar)
3. `npx eas-cli login`
4. `npx eas-cli build:configure`
5. `npx eas-cli build -p android --profile preview`

Derleme bitince Expo'daki **Builds** sayfasından APK'yı telefona kur.

## Uygulamada

- İlk açılışta **Modelleri indir** düğmesine bas (Wi-Fi'de, yaklaşık 500 MB).
- Yazarak ya da **Mik** düğmesiyle konuş.
- Hafıza için: `not: yarın saat 10'da toplantı var`
- İndirme hata verirse `src/config.ts` içindeki bağlantıları değiştir.
- Not: Expo Go ile çalışmaz, `eas build` ile derlenmiş uygulama gerekir.
