'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileText, UploadCloud, Download, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import LanguageSelector from './LanguageSelector';
import {
  LANGUAGES,
  MAX_FILE_SIZE_BYTES,
  SUPPORTED_DOCUMENT_EXTENSIONS,
  SUPPORTED_DOCUMENT_TYPES,
} from '@/lib/languages';
import { formatBytes } from '@/lib/utils';

type Status = 'idle' | 'uploading' | 'processing' | 'done' | 'error';

export default function DocumentTranslator() {
  const [file, setFile] = useState<File | null>(null);
  const [targetLang, setTargetLang] = useState('IT');
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [translatedName, setTranslatedName] = useState<string>('');

  const onDrop = useCallback((accepted: File[], rejected: any[]) => {
    if (rejected.length > 0) {
      const reason = rejected[0].errors[0]?.code;
      if (reason === 'file-too-large') {
        toast.error('File troppo grande. Il limite è 10MB.');
      } else {
        toast.error('Formato non supportato. Usa PDF, DOCX, PPTX o TXT.');
      }
      return;
    }
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setStatus('idle');
    setDownloadUrl(null);
    setProgress(0);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_FILE_SIZE_BYTES,
    accept: SUPPORTED_DOCUMENT_TYPES.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    multiple: false,
    disabled: status === 'uploading' || status === 'processing',
  });

  function reset() {
    setFile(null);
    setStatus('idle');
    setProgress(0);
    setDownloadUrl(null);
  }

  async function handleTranslate() {
    if (!file) return;
    setStatus('uploading');
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('targetLang', targetLang);

      // Avanzamento simulato durante l'upload/elaborazione lato server.
      // In produzione, sostituire con polling dello stato reale del job
      // (l'API Document di DeepL è asincrona: upload -> status -> download).
      setStatus('processing');
      const progressTimer = setInterval(() => {
        setProgress((p) => (p < 90 ? p + Math.random() * 12 : p));
      }, 500);

      const res = await fetch('/api/translate-document', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? 'Errore durante la traduzione del documento');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setTranslatedName(buildTranslatedFilename(file.name, targetLang));
      setProgress(100);
      setStatus('done');
      toast.success('Documento tradotto con successo');
    } catch (err: any) {
      setStatus('error');
      toast.error(err.message ?? 'Errore durante la traduzione del documento');
    }
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center justify-end gap-2 rounded-2xl border border-ink-200/10 bg-paper-100/60 p-3 dark:border-ink-700 dark:bg-ink-800/60">
        <span className="text-sm text-ink-600 dark:text-paper-300">Traduci in</span>
        <LanguageSelector value={targetLang} options={LANGUAGES} onChange={setTargetLang} align="right" />
      </div>

      {!file ? (
        <div
          {...getRootProps()}
          className={`focus-ring flex min-h-[280px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragActive
              ? 'border-signal-500 bg-signal-500/5'
              : 'border-ink-200/20 bg-paper-50 hover:border-signal-400/50 dark:border-ink-700 dark:bg-ink-900'
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud size={36} className="text-signal-500" strokeWidth={1.5} />
          <div>
            <p className="font-display text-base font-medium text-ink-900 dark:text-paper-50">
              {isDragActive ? 'Rilascia il file qui' : 'Trascina un documento o clicca per selezionarlo'}
            </p>
            <p className="mt-1 text-sm text-ink-600 dark:text-paper-300">
              PDF, DOCX, PPTX, TXT — max 10MB
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-ink-200/10 bg-paper-50 p-6 dark:border-ink-700 dark:bg-ink-900">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-signal-500/10 text-signal-500">
                <FileText size={20} />
              </div>
              <div>
                <p className="max-w-[220px] truncate font-medium text-ink-900 dark:text-paper-50 sm:max-w-xs">
                  {file.name}
                </p>
                <p className="text-xs text-ink-600 dark:text-paper-300">{formatBytes(file.size)}</p>
              </div>
            </div>
            {status !== 'processing' && status !== 'uploading' && (
              <button
                onClick={reset}
                aria-label="Rimuovi file"
                className="focus-ring rounded-full p-1.5 text-ink-600 hover:bg-paper-200 hover:text-ember-500 dark:text-paper-300 dark:hover:bg-ink-800"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {(status === 'uploading' || status === 'processing') && (
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs text-ink-600 dark:text-paper-300">
                <span className="flex items-center gap-1.5">
                  <Loader2 size={12} className="animate-spin" />
                  {status === 'uploading' ? 'Caricamento…' : 'Traduzione in corso…'}
                </span>
                <span className="font-mono">{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-200 dark:bg-ink-700">
                <div
                  className="h-full rounded-full bg-signal-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {status === 'idle' && (
            <button
              onClick={handleTranslate}
              className="focus-ring mt-5 w-full rounded-xl bg-signal-500 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-signal-600"
            >
              Traduci documento
            </button>
          )}

          {status === 'done' && downloadUrl && (
            <a
              href={downloadUrl}
              download={translatedName}
              className="focus-ring mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-signal-500 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-signal-600"
            >
              <Download size={16} /> Scarica documento tradotto
            </a>
          )}

          {status === 'error' && (
            <button
              onClick={handleTranslate}
              className="focus-ring mt-5 w-full rounded-xl bg-ember-500 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ember-600"
            >
              Riprova
            </button>
          )}
        </div>
      )}

      <p className="mt-3 text-center text-xs text-ink-600/70 dark:text-paper-300/50">
        Formati supportati: {SUPPORTED_DOCUMENT_EXTENSIONS.join(', ')} — la formattazione originale viene mantenuta
      </p>
    </div>
  );
}

function buildTranslatedFilename(original: string, targetLang: string) {
  const dot = original.lastIndexOf('.');
  if (dot === -1) return `${original}_${targetLang}`;
  return `${original.slice(0, dot)}_${targetLang}${original.slice(dot)}`;
}
