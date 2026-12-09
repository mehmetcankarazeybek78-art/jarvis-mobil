import * as FS from 'expo-file-system/legacy';

const dir = FS.documentDirectory + 'models/';
export const pathOf = (f: string) => (dir + f).replace('file://', '');

export async function has(f: string) {
  return (await FS.getInfoAsync(dir + f)).exists;
}

export async function download(f: string, url: string, onProgress: (p: number) => void) {
  await FS.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {});
  const tmp = dir + f + '.part';
  const dl = FS.createDownloadResumable(url, tmp, {}, (p) =>
    onProgress(p.totalBytesExpectedToWrite ? p.totalBytesWritten / p.totalBytesExpectedToWrite : 0)
  );
  const r = await dl.downloadAsync();
  if (!r || r.status !== 200) throw new Error('İndirme başarısız (kod: ' + r?.status + ')');
  await FS.moveAsync({ from: tmp, to: dir + f });
}
