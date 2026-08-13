'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Copy, Volume2, X, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import LanguageSelector from './LanguageSelector';
import { AUTO_DETECT, LANGUAGES, languageLabel } from '@/lib/languages';
import { debounce } from '@/lib/utils';

const MAX_CHARS = 5000;

export default function TextTranslator() {
  const [sourceLang, setSourceLang] = useState('AUTO');
  const [targetLang, setTargetLang] = useState('IT');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [copied, setCopied] = useState(false);
  const requestIdRef = useRef(0);

  const sourceOptions = useMemo(() => [AUTO_DETECT, ...LANGUAGES], []);

  const runTranslation = useCallback(async (text: string, source: string, target: string) => {
    if (!text.trim()) {
      setTranslatedText('');
      setDetectedLang(null);
      return;
    }
    const requestId = ++requestIdRef.current;
    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sourceLang: source, targetLang: target }),
      });
      if (!res.ok) throw new Error('Errore di traduzione');
      const data = await res.json();
      // Ignora risposte "stale" se l'utente ha continuato a digitare
      if (requestId !== requestIdRef.current) return;
      setTranslatedText(data.translatedText ?? '');
      if (data.detectedSourceLang) setDetectedLang(data.detectedSourceLang);
    } catch (err) {
      toast.error('Impossibile tradurre il testo. Riprova.');
    } finally {
      if (requestId === requestIdRef.current) setIsTranslating(false);
    }
  }, []);

  // Debounce di 500ms sulle chiamate API
  const debouncedTranslate = useMemo(() => debounce(runTranslation, 500), [runTranslation]);

  useEffect(() => {
    debouncedTranslate(sourceText, sourceLang, targetLang);
  }, [sourceText, sourceLang, targetLang, debouncedTranslate]);

  function handleSwap() {
    if (sourceLang === 'AUTO') {
      toast.info('Seleziona una lingua di partenza specifica per invertire.');
      return;
    }
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  }

  async function handleCopy() {
    if (!translatedText) return;
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    toast.success('Testo copiato negli appunti');
    setTimeout(() => setCopied(false), 1500);
  }

  function handleListen() {
    if (!translatedText) return;
    if (!('speechSynthesis' in window)) {
      toast.error('Sintesi vocale non supportata su questo browser.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(translatedText);
    utterance.lang = targetLang.toLowerCase();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  const charCount = sourceText.length;
  const overLimit = charCount > MAX_CHARS;

  return (
    <div className="animate-fade-up">
      {/* Barra lingue */}
      <div className="mb-3 flex items-center justify-between rounded-2xl border border-ink-200/10 bg-paper-100/60 p-1.5 dark:border-ink-700 dark:bg-ink-800/60">
        <div className="flex flex-1 items-center justify-center">
          <LanguageSelector value={sourceLang} options={sourceOptions} onChange={setSourceLang} />
          {sourceLang === 'AUTO' && detectedLang && (
            <span className="ml-1 rounded-full bg-signal-500/10 px-2 py-0.5 font-mono text-[10px] text-signal-500">
              rilevato: {languageLabel(detectedLang)}
            </span>
          )}
        </div>
        <button
          onClick={handleSwap}
          aria-label="Inverti lingue"
          className="focus-ring group flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper-50 text-ink-700 shadow-sm transition-colors hover:text-signal-500 dark:bg-ink-900 dark:text-paper-200"
        >
          <ArrowLeftRight size={15} className="transition-transform group-active:animate-swap-spin" />
        </button>
        <div className="flex flex-1 items-center justify-center">
          <LanguageSelector value={targetLang} options={LANGUAGES} onChange={setTargetLang} align="right" />
        </div>
      </div>

      {/* Colonne testo */}
      <div className="grid grid-cols-1 divide-y divide-ink-200/10 overflow-hidden rounded-2xl border border-ink-200/10 dark:divide-ink-700 dark:border-ink-700 md:grid-cols-2 md:divide-x md:divide-y-0">
        {/* Sinistra: sorgente */}
        <div className="relative flex min-h-[280px] flex-col bg-paper-50 dark:bg-ink-900">
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Digita o incolla il testo da tradurre…"
            maxLength={MAX_CHARS + 200}
            className="focus-ring flex-1 resize-none bg-transparent p-5 text-[17px] leading-relaxed text-ink-900 placeholder:text-ink-600/40 dark:text-paper-50 dark:placeholder:text-paper-300/30"
          />
          <div className="flex items-center justify-between border-t border-ink-200/10 px-5 py-2.5 dark:border-ink-700">
            {sourceText ? (
              <button
                onClick={() => setSourceText('')}
                className="focus-ring flex items-center gap-1 rounded-md text-xs text-ink-600 hover:text-ember-500 dark:text-paper-300"
              >
                <X size={13} /> Cancella
              </button>
            ) : (
              <span />
            )}
            <span className={`font-mono text-xs ${overLimit ? 'text-ember-500' : 'text-ink-600/60 dark:text-paper-300/50'}`}>
              {charCount} / {MAX_CHARS}
            </span>
          </div>
        </div>

        {/* Destra: output */}
        <div className="relative flex min-h-[280px] flex-col bg-paper-100/40 dark:bg-ink-800/40">
          <div className="flex-1 p-5 text-[17px] leading-relaxed text-ink-900 dark:text-paper-50">
            {isTranslating ? (
              <div className="flex items-center gap-2 text-sm text-ink-600 dark:text-paper-300">
                <Loader2 size={15} className="animate-spin" /> Traduzione in corso…
              </div>
            ) : (
              translatedText || (
                <span className="text-ink-600/40 dark:text-paper-300/30">La traduzione apparirà qui</span>
              )
            )}
          </div>
          <div className="flex items-center gap-3 border-t border-ink-200/10 px-5 py-2.5 dark:border-ink-700">
            <button
              onClick={handleCopy}
              disabled={!translatedText}
              className="focus-ring flex items-center gap-1 rounded-md text-xs text-ink-600 transition-colors hover:text-signal-500 disabled:opacity-30 dark:text-paper-300"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copiato' : 'Copia'}
            </button>
            <button
              onClick={handleListen}
              disabled={!translatedText}
              className="focus-ring flex items-center gap-1 rounded-md text-xs text-ink-600 transition-colors hover:text-signal-500 disabled:opacity-30 dark:text-paper-300"
            >
              <Volume2 size={13} /> Ascolta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
