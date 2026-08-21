import React, { useState, useEffect } from 'react';
import { Smartphone, Download, CheckCircle2, X, ExternalLink, ShieldCheck, WifiOff, Sparkles, Share2, Layers, Check, Copy } from 'lucide-react';

interface InstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  onInstallPrompt: () => Promise<void>;
}

type PlatformTab = 'android' | 'apk' | 'ios';

export const InstallModal: React.FC<InstallModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstallPrompt
}) => {
  const [activeTab, setActiveTab] = useState<PlatformTab>('android');
  const [isAndroidDevice, setIsAndroidDevice] = useState(false);
  const [isIOSDevice, setIsIOSDevice] = useState(false);
  const [isInstalledStandalone, setIsInstalledStandalone] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const ua = navigator.userAgent || '';
      const isAndroid = /android/i.test(ua);
      const isIOS = /iphone|ipad|ipod/i.test(ua);
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;

      setIsAndroidDevice(isAndroid);
      setIsIOSDevice(isIOS);
      setIsInstalledStandalone(isStandalone);

      if (isIOS && !isAndroid) {
        setActiveTab('ios');
      } else {
        setActiveTab('android');
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : 'https://foglolinjen.ax';

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in" 
      onClick={onClose}
    >
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#1c1626] rounded-3xl shadow-2xl overflow-hidden animate-slide-up border border-black/5 dark:border-white/10 flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-gradient-to-r from-brand-900 via-[#201535] to-brand-950 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center shadow-inner">
              <Smartphone className="w-5 h-5 text-accent-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display leading-snug">Installera på Android & mobil</h3>
              <p className="text-xs text-white/70">Föglölinjen 2026 i din telefon</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-white/10 text-white/70 hover:text-white rounded-full transition-colors"
            aria-label="Stäng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 sm:px-6 pt-4 bg-gray-50/50 dark:bg-white/[0.02] border-b border-gray-100 dark:border-white/5">
          <div className="flex p-1 bg-gray-100 dark:bg-[#130f1b] rounded-2xl gap-1">
            <button
              onClick={() => setActiveTab('android')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'android'
                  ? 'bg-white dark:bg-[#282137] text-brand-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
              <span>Android (WebAPK)</span>
              {isAndroidDevice && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-extrabold uppercase">
                  Din enhet
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('apk')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'apk'
                  ? 'bg-white dark:bg-[#282137] text-brand-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-brand-500" />
              <span>APK & Play Store</span>
            </button>

            <button
              onClick={() => setActiveTab('ios')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'ios'
                  ? 'bg-white dark:bg-[#282137] text-brand-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 text-blue-500" />
              <span>iPhone / iOS</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[calc(80vh-140px)]">
          {/* Status banner if already standalone */}
          {isInstalledStandalone && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 text-emerald-800 dark:text-emerald-300 text-xs">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
              <div>
                <p className="font-bold">Appen är redan installerad i standalone-läge!</p>
                <p className="opacity-90">Du har full offline-tillgång och snabb åtkomst från startskärmen.</p>
              </div>
            </div>
          )}

          {/* ANDROID TAB */}
          {activeTab === 'android' && (
            <div className="space-y-4">
              {/* Direct Install Button if supported */}
              {deferredPrompt && (
                <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl text-center space-y-3">
                  <div className="flex items-center justify-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Snabbinstallation tillgänglig</span>
                  </div>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400/90">
                    Tryck på knappen nedan för att lägga till Föglölinjen som en riktig app direkt i din Android-telefon.
                  </p>
                  <button
                    onClick={onInstallPrompt}
                    className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Installera Föglölinjen på Android
                  </button>
                </div>
              )}

              {/* Step by Step for Android */}
              <div className="p-4 bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  <Smartphone className="w-4 h-4" />
                  <span>Steg för steg i Google Chrome / Samsung Internet:</span>
                </div>
                <ol className="space-y-2.5 text-xs text-gray-700 dark:text-gray-300">
                  <li className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-[11px]">1</span>
                    <span>Öppna webbadressen i <strong>Google Chrome</strong>, <strong>Samsung Internet</strong> eller <strong>Edge</strong> på din Android.</span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-[11px]">2</span>
                    <span>Tryck på de tre punkterna (<strong>⋮</strong> eller <strong>≡</strong> i menyfältet).</span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-[11px]">3</span>
                    <span>Välj <strong>"Installera app"</strong> (eller <em>"Lägg till på startskärmen"</em>).</span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-[11px]">4</span>
                    <span>Tryck <strong>"Installera"</strong>. Android skapar nu en officiell WebAPK i din applåda med egen ikon!</span>
                  </li>
                </ol>
              </div>

              {/* Native features box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="p-3 bg-white dark:bg-white/[0.02] border border-gray-100 dark:border-white/5 rounded-xl flex items-start gap-2.5">
                  <WifiOff className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-gray-900 dark:text-white">100% Offline</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Fungerar på färjan även utan mobildata.</p>
                  </div>
                </div>
                <div className="p-3 bg-white dark:bg-white/[0.02] border border-gray-100 dark:border-white/5 rounded-xl flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-gray-900 dark:text-white">Eget fönster</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Inga webbläsarflikar – ser ut som en vanlig app.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* APK & GOOGLE PLAY TAB */}
          {activeTab === 'apk' && (
            <div className="space-y-4 text-left">
              <div className="p-4 bg-gradient-to-br from-brand-900/10 via-brand-500/10 to-emerald-500/10 border border-brand-500/20 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-brand-900 dark:text-brand-300 font-bold text-sm">
                  <Download className="w-4 h-4 text-brand-500" />
                  <span>Skapa & Ladda ner .APK / Google Play Paket (.AAB)</span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                  Appen är helt förberedd med giltigt Web Manifest, Service Worker och ikoner. Du kan direkt generera en färdig Android APK för installation eller ett Google Play Store-paket (.aab).
                </p>

                <a
                  href={`https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(currentUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-bold rounded-xl shadow-lg shadow-brand-600/20 transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
                >
                  <Sparkles className="w-4 h-4 text-accent-300" />
                  <span>Öppna i PWABuilder för att ladda ner APK / AAB</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              </div>

              {/* Step by step guide */}
              <div className="p-4 bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                  Så här gör du för APK eller Google Play Store:
                </h4>
                
                <div className="space-y-3 text-xs text-gray-600 dark:text-gray-300">
                  <div className="p-3 bg-white dark:bg-[#20182b] rounded-xl border border-gray-100 dark:border-white/5">
                    <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold flex items-center justify-center">1</span>
                      Ladda ner APK:n direkt till mobilen:
                    </p>
                    <p className="text-[11px] mt-1 pl-5.5 text-gray-500 dark:text-gray-400">
                      Klicka på knappen ovan, välj <strong>"Package for Android"</strong> &rarr; <strong>"Download Package"</strong>. Öppna .apk-filen på din Android-telefon för att installera den direkt.
                    </p>
                  </div>

                  <div className="p-3 bg-white dark:bg-[#20182b] rounded-xl border border-gray-100 dark:border-white/5">
                    <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-brand-500/20 text-brand-600 dark:text-brand-400 text-[10px] font-bold flex items-center justify-center">2</span>
                      Publicera på Google Play Store:
                    </p>
                    <p className="text-[11px] mt-1 pl-5.5 text-gray-500 dark:text-gray-400">
                      I det nedladdade paketet finns en <code>.aab</code> (Android App Bundle). Logga in på ditt <a href="https://play.google.com/console" target="_blank" rel="noreferrer" className="text-brand-500 font-bold hover:underline inline-flex items-center gap-0.5">Google Play Console-konto <ExternalLink className="w-2.5 h-2.5" /></a>, skapa en ny app och ladda upp .aab-filen under <em>Produktion / Release</em>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-gray-100 dark:bg-[#130f1b] rounded-xl text-xs flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Appens Webbadress</p>
                  <p className="font-mono text-[11px] text-gray-700 dark:text-gray-300 truncate">{currentUrl}</p>
                </div>
                <button
                  onClick={handleCopyLink}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    copiedUrl ? 'bg-emerald-500 text-white' : 'bg-brand-500 text-white hover:bg-brand-600'
                  }`}
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl ? 'Kopierad' : 'Kopiera'}
                </button>
              </div>
            </div>
          )}

          {/* IOS TAB */}
          {activeTab === 'ios' && (
            <div className="space-y-4 text-left">
              <div className="p-4 bg-sky-500/10 border border-sky-500/20 rounded-2xl space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  För iPhone / iPad (Safari):
                </p>
                <ol className="space-y-2.5 text-xs text-gray-700 dark:text-gray-300">
                  <li className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 font-bold flex items-center justify-center text-[11px]">1</span>
                    <span>Öppna i webbläsaren <strong>Safari</strong>.</span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 font-bold flex items-center justify-center text-[11px]">2</span>
                    <span>Tryck på <strong>Dela-knappen</strong> (fyrkant med pil som pekar uppåt i bottenmenyn).</span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 font-bold flex items-center justify-center text-[11px]">3</span>
                    <span>Scrolla ner och välj <strong>"Lägg till på hemskärmen"</strong>.</span>
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] flex items-center justify-between gap-3">
          <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium truncate">
            Tidtabell 2026 • M/s Skarven
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 font-bold text-xs rounded-xl transition-all shadow-sm"
          >
            Stäng
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstallModal;
