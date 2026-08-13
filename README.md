# LinguaBridge — App di traduzione testo e documenti

App Next.js (App Router) per la traduzione di testi e documenti, con supporto
per PDF, DOCX, PPTX e TXT tramite l'API DeepL.

## 1. Architettura del progetto

```
translate-app/
├── app/
│   ├── layout.tsx                  # Layout radice: font, tema, Toaster
│   ├── page.tsx                    # Pagina principale con switch Testo/Documenti
│   ├── globals.css                 # Stili globali Tailwind
│   └── api/
│       ├── translate-text/
│       │   └── route.ts            # POST — traduzione testo (DeepL /v2/translate)
│       └── translate-document/
│           └── route.ts            # POST — upload, polling e download documento
├── components/
│   ├── TextTranslator.tsx          # Scheda "Traduzione testo" (debounce, TTS, copia)
│   ├── DocumentTranslator.tsx      # Scheda "Traduci documenti" (dropzone, progress)
│   ├── LanguageSelector.tsx        # Selettore lingua riutilizzabile
│   └── ThemeToggle.tsx             # Switch tema chiaro/scuro
├── lib/
│   ├── languages.ts                # Elenco lingue, limiti file, tipi supportati
│   └── utils.ts                    # cn(), formatBytes(), debounce()
├── tailwind.config.ts
├── next.config.js
├── tsconfig.json
├── postcss.config.js
├── package.json
└── .env.local.example
```

## 2. Installazione

```bash
# 1. Estrai/clona il progetto ed entra nella cartella
cd translate-app

# 2. Installa le dipendenze
npm install

# 3. Copia il file di esempio delle variabili d'ambiente
cp .env.local.example .env.local
```

## 3. Configurazione API key

1. Crea un account su [DeepL API](https://www.deepl.com/pro-api) (esiste un piano
   Free gratuito fino a 500.000 caratteri/mese, sufficiente per iniziare).
2. Copia la tua API key nel file `.env.local`:

   ```
   DEEPL_API_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx:fx
   ```

3. **Importante**: le chiavi del piano Free terminano con `:fx` e usano l'host
   `api-free.deepl.com`, già impostato di default in entrambe le API routes
   (`app/api/translate-text/route.ts` e `app/api/translate-document/route.ts`).
   Se hai un piano **Pro**, sostituisci `DEEPL_BASE_URL` / `DEEPL_API_URL` con
   `https://api.deepl.com/v2` in entrambi i file.

## 4. Avvio in sviluppo

```bash
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000).

## 5. Build di produzione

```bash
npm run build
npm run start
```

## 6. Note sul deploy (Vercel o simili)

- La traduzione documenti usa l'**API Document di DeepL**, che è asincrona
  (upload → polling stato → download). La route `translate-document` include
  `export const maxDuration = 90` per estendere il timeout della funzione
  serverless: su Vercel questo richiede un piano **Pro o superiore** (il piano
  Hobby è limitato a 10s). In alternativa, valuta di spostare il polling in un
  job in background con webhook/queue (es. Vercel Cron, Inngest, QStash).
- Il limite di 10MB per i documenti è applicato sia lato client
  (`react-dropzone`) sia lato server (route handler), oltre che tramite
  `experimental.serverActions.bodySizeLimit` in `next.config.js`.
- Le chiamate a `/api/translate-text` usano un debounce di 500ms lato client
  per ridurre le richieste durante la digitazione.

## 7. Funzionalità incluse

- Traduzione testo con rilevamento automatico della lingua, contatore
  caratteri (max 5000), scambio rapido sorgente/destinazione, copia negli
  appunti e lettura vocale (Web Speech API, non richiede API aggiuntive).
- Traduzione documenti (PDF, DOCX, PPTX, TXT) con drag-and-drop, barra di
  avanzamento e download del file tradotto mantenendo la formattazione
  originale (gestita nativamente da DeepL).
- Tema chiaro/scuro persistente (localStorage), senza flash al caricamento.
- Notifiche toast per errori e conferme (libreria `sonner`).
- Layout responsive: colonne testo affiancate su desktop, impilate su mobile.

## 8. Estensioni future suggerite

- Autenticazione utenti e cronologia traduzioni.
- Traduzione di più documenti in coda.
- Selettore di glossari personalizzati (supportato da DeepL API).
- Caching delle traduzioni testo più frequenti.
