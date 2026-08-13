'use client';

import { useState } from 'react';
import { Languages, Type, FileStack } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import TextTranslator from '@/components/TextTranslator';
import DocumentTranslator from '@/components/DocumentTranslator';
import { cn } from '@/lib/utils';

type Tab = 'text' | 'document';

export default function Home() {
  const [tab, setTab] = useState<Tab>('text');

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-signal-500 text-white">
              <Languages size={18} />
            </div>
            <span className="font-display text-lg font-bold text-ink-900 dark:text-paper-50">
              LinguaBridge
            </span>
          </div>
          <ThemeToggle />
        </header>

        {/* Titolo */}
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink-900 dark:text-paper-50 sm:text-4xl">
            Traduci testo e documenti, all'istante
          </h1>
          <p className="mt-2 text-ink-600 dark:text-paper-300">
            Oltre 25 lingue. Formattazione originale sempre mantenuta.
          </p>
        </div>

        {/* Switch schede */}
        <div className="mb-6 flex justify-center">
          <div className="inline-flex rounded-full border border-ink-200/10 bg-paper-100 p-1 dark:border-ink-700 dark:bg-ink-800">
            <button
              onClick={() => setTab('text')}
              className={cn(
                'focus-ring flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                tab === 'text'
                  ? 'bg-signal-500 text-white shadow-sm'
                  : 'text-ink-600 hover:text-ink-900 dark:text-paper-300 dark:hover:text-paper-50'
              )}
            >
              <Type size={15} /> Traduzione testo
            </button>
            <button
              onClick={() => setTab('document')}
              className={cn(
                'focus-ring flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                tab === 'document'
                  ? 'bg-signal-500 text-white shadow-sm'
                  : 'text-ink-600 hover:text-ink-900 dark:text-paper-300 dark:hover:text-paper-50'
              )}
            >
              <FileStack size={15} /> Traduci documenti
            </button>
          </div>
        </div>

        {/* Contenuto */}
        {tab === 'text' ? <TextTranslator /> : <DocumentTranslator />}

        <footer className="mt-12 text-center text-xs text-ink-600/60 dark:text-paper-300/40">
          Powered by DeepL API · LinguaBridge {new Date().getFullYear()}
        </footer>
      </div>
    </main>
  );
}
