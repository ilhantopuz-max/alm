import React, { useState } from 'react';
import { CheckCircle2, Copy, Download, FileArchive, Settings, ShieldCheck, Smartphone } from 'lucide-react';
import { UserProfile } from '../types/lexi';
import { createZipBlob } from '../utils/zipBuilder';
import { PWAInstallButton } from './PWAInstallButton';

interface AndroidApkViewProps {
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onResetProgress: () => void;
}

const CAPACITOR_CONFIG_TEXT = `{
  "appId": "de.isnbildungsakademie.lexi",
  "appName": "ISN Lexi",
  "webDir": "dist",
  "server": {
    "androidScheme": "https"
  },
  "android": {
    "allowMixedContent": false,
    "backgroundColor": "#0B2545"
  }
}
`;

const GITHUB_WORKFLOW_TEXT = `name: Build ISN Lexi Android APK

on:
  workflow_dispatch:
  push:
    branches:
      - main
      - master

jobs:
  build-apk:
    name: Build Android APK
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Set up Java 21
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'

      - name: Set up Android SDK
        uses: android-actions/setup-android@v3

      - name: Install dependencies and build web app
        run: |
          npm install --legacy-peer-deps
          npm run build

      - name: Install Capacitor and configure Android project
        run: |
          npm install --no-save --legacy-peer-deps @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7
          if [ ! -d "android" ]; then
            npx cap add android
          fi
          npx cap sync android

      - name: Build Android Debug APK
        working-directory: android
        run: |
          chmod +x gradlew
          ./gradlew assembleDebug --no-daemon

      - name: Prepare APK artifact
        run: |
          mkdir -p release-apk
          cp android/app/build/outputs/apk/debug/app-debug.apk release-apk/ISN-Lexi.apk

      - name: Upload ISN-Lexi.apk
        uses: actions/upload-artifact@v4
        with:
          name: ISN-Lexi-Android-APK
          path: release-apk/ISN-Lexi.apk
          retention-days: 30
`;

const GUIDE_TEXT = `# ISN Lexi — Android APK Derleme Rehberi

Bu paket, ISN Lexi web uygulamasını doğrudan .apk dosyasına dönüştürmeniz için gereken Capacitor Android yapılandırmasını ve otomatik GitHub Actions (\`.github/workflows/build.yml\`) iş akışını içerir.

## Yöntem 1: GitHub Actions (build.yml) ile Bulutta Otomatik APK Üretme
1. Projenizi GitHub'a yükleyin.
2. \`.github/workflows/build.yml\` ve \`capacitor.config.json\` dosyalarının depo kökünde olduğundan emin olun.
3. GitHub -> Actions sekmesinden "Build ISN Lexi Android APK" iş akışını çalıştırın.
4. İşlem tamamlandığında Artifacts bölümünden \`ISN-Lexi-Android-APK\` (\`ISN-Lexi.apk\`) dosyasını indirip Android cihazınıza kurun.

## Yöntem 2: Yerel Bilgisayarda APK Üretme (Android Studio / Gradle ile)
\`\`\`bash
npm install
npm run build
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
\`\`\`
Üretilen APK yolu: \`android/app/build/outputs/apk/debug/app-debug.apk\`
`;

export const AndroidApkView: React.FC<AndroidApkViewProps> = ({
  profile,
  onUpdateProfile,
  onResetProgress,
}) => {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [downloadedKit, setDownloadedKit] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [goalInput, setGoalInput] = useState(String(profile.dailyGoal));
  const [savedNotice, setSavedNotice] = useState(false);

  const cliSnippet = `npm install && npm run build && npm install @capacitor/core @capacitor/cli @capacitor/android && npx cap add android && npx cap sync android && cd android && ./gradlew assembleDebug`;

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(cliSnippet);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadApkKit = () => {
    const blob = createZipBlob([
      { name: 'capacitor.config.json', content: CAPACITOR_CONFIG_TEXT },
      { name: '.github/workflows/build.yml', content: GITHUB_WORKFLOW_TEXT },
      { name: 'APK_OLUSTURMA_REHBERI.md', content: GUIDE_TEXT },
    ]);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ISN-Lexi-Android-APK-Kit.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadedKit(true);
  };

  const handleDownloadBuildYml = () => {
    const blob = new Blob([GITHUB_WORKFLOW_TEXT], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'build.yml';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGoal = Math.max(5, Math.min(100, Number(goalInput) || 20));
    onUpdateProfile({
      name: nameInput.trim() || 'Katılımcı',
      dailyGoal: parsedGoal,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Section 1: Instant Android Installation (PWA) */}
      <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4E89]">
              <Smartphone className="h-4 w-4" />
              <span>Android Uygulama Kurulumu · Çevrimdışı PWA</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0B2545]">
              ISN Lexi’yi Android Cihazınıza Kurun
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Bu uygulama Android Chrome üzerinde tam ekran, simgeli ve çevrimdışı çalışabilen
              standart PWA mimarisiyle hazırlanmıştır. Doğrudan ana ekrana kurarak uygulama gibi
              kullanabilirsiniz.
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton variant="card" />
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E3E9F2] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2A9D8F] mt-0.5" />
            <div>
              <div className="font-semibold text-[#0B2545]">Çevrimdışı Çalışma</div>
              <p className="text-xs text-[#64748B]">Service Worker ile kelime kartları internet olmadan da açılır.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2A9D8F] mt-0.5" />
            <div>
              <div className="font-semibold text-[#0B2545]">Tam Ekran Deneyimi</div>
              <p className="text-xs text-[#64748B]">Tarayıcı adres çubuğu olmadan bağımsız uygulama penceresinde çalışır.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2A9D8F] mt-0.5" />
            <div>
              <div className="font-semibold text-[#0B2545]">Kurumsal Kimlik İkonları</div>
              <p className="text-xs text-[#64748B]">192px, 512px ve Android uyumlu maskable simgeler dahildir.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Native .APK Compilation Kit (Capacitor + GitHub Actions) */}
      <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B2545]">
              <ShieldCheck className="h-4 w-4 text-[#2A9D8F]" />
              <span>Capacitor Android · .APK Derleme Paketi</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0B2545]">
              Gerçek .APK Dosyası Üretme Paketi
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Web tarayıcı ortamında Android SDK/Gradle bulunmadığı için doğrudan ikili{' '}
              <code className="font-mono-num text-xs bg-[#EEF3F9] px-1.5 py-0.5 rounded">.apk</code>{' '}
              derlemesi bulut veya yerel Android derleyicisinde yapılır. Aşağıdaki paket ile projenizi
              Android Studio kurmadan GitHub Actions üzerinden otomatik <strong>app-debug.apk</strong>{' '}
              çıktısına dönüştürebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadBuildYml}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[48px] whitespace-nowrap"
            >
              <Download className="h-4 w-4 text-[#1D4E89]" />
              <span>build.yml İndir</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadApkKit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4E89] min-h-[48px] whitespace-nowrap"
            >
              <FileArchive className="h-4 w-4" />
              <span>{downloadedKit ? 'APK Paketi İndirildi' : 'APK Build Paketini İndir (.zip)'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-[#E3E9F2] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#0B2545]">
              Yerel Bilgisayar / Terminal Derleme Komutu
            </span>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0B2545] hover:bg-[#F1F5F9] min-h-[36px]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copiedCmd ? 'Kopyalandı' : 'Kopyala'}</span>
            </button>
          </div>
          <pre className="font-mono-num overflow-x-auto text-xs text-[#334155] leading-relaxed">
            {cliSnippet}
          </pre>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#475569]">
          <div className="rounded-xl border border-[#E3E9F2] p-4">
            <div className="font-semibold text-[#0B2545]">1. Paket Kimliği</div>
            <p className="mt-1 font-mono-num text-[#1D4E89]">de.isnbildungsakademie.lexi</p>
          </div>
          <div className="rounded-xl border border-[#E3E9F2] p-4">
            <div className="font-semibold text-[#0B2545]">2. Otomatik Bulut Derleme</div>
            <p className="mt-1">GitHub Actions (Java 17 + Gradle) ile 2 dakikada .apk çıktısı.</p>
          </div>
          <div className="rounded-xl border border-[#E3E9F2] p-4">
            <div className="font-semibold text-[#0B2545]">3. Çıktı Dosyası</div>
            <p className="mt-1 font-mono-num">app-debug.apk / app-release.apk</p>
          </div>
        </div>
      </section>

      {/* Section 3: Profile & Academy Settings */}
      <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-7 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#E3E9F2] pb-3">
          <Settings className="h-4 w-4 text-[#1D4E89]" />
          <h2 className="text-base font-bold text-[#0B2545]">Öğrenci Profili ve Akademi Ayarları</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#334155] mb-1.5">
              Ad Soyad
            </label>
            <input
              id="prof-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#1D4E89] focus:outline-none min-h-[44px]"
            />
          </div>

          <div>
            <label htmlFor="prof-goal" className="block text-xs font-semibold text-[#334155] mb-1.5">
              Günlük Kelime Hedefi
            </label>
            <input
              id="prof-goal"
              type="number"
              min={5}
              max={100}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="font-mono-num w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#1D4E89] focus:outline-none min-h-[44px]"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between rounded-xl border border-[#E3E9F2] bg-[#FAFBFD] p-4">
            <div>
              <div className="text-sm font-semibold text-[#0B2545]">
                Tüm CEFR Seviyelerini Serbest Aç (Öğretmen / Önizleme Modu)
              </div>
              <p className="text-xs text-[#64748B]">
                Açıldığında A2 ve B1 seviyeleri bitirme sınavı beklenmeden incelenebilir.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.unlockAllLevels}
              onClick={() => onUpdateProfile({ unlockAllLevels: !profile.unlockAllLevels })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                profile.unlockAllLevels ? 'bg-[#2A9D8F]' : 'bg-[#CBD5E1]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  profile.unlockAllLevels ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4E89] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2545] min-h-[44px]"
              >
                <Download className="h-4 w-4 hidden" />
                <span>Ayarları Kaydet</span>
              </button>
              {savedNotice && (
                <span className="text-xs font-semibold text-[#2A9D8F]">Kaydedildi</span>
              )}
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="rounded-xl border border-[#FECACA] px-4 py-2.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] min-h-[44px]"
              >
                İlerlemeyi Sıfırla
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded-xl bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white min-h-[40px]"
                >
                  Evet, Sıfırla
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl border border-[#CBD5E1] px-3 py-2 text-xs font-medium text-[#475569] min-h-[40px]"
                >
                  Vazgeç
                </button>
              </div>
            )}
          </div>
        </form>
      </section>
    </div>
  );
};
