import { NextRequest, NextResponse } from 'next/server';

// Endpoint: POST /api/translate-document
// Body: multipart/form-data con campi "file" e "targetLang"
// Risposta: il file tradotto come binario (stream), con lo stesso content-type dell'originale.
//
// Il flusso dell'API Document di DeepL è asincrono in 3 fasi:
//   1) upload  -> POST /v2/document            => { document_id, document_key }
//   2) status  -> GET  /v2/document/:id         => { status: "queued"|"translating"|"done"|"error" }
//   3) download-> GET  /v2/document/:id/result  => file binario tradotto

const DEEPL_BASE_URL = 'https://api-free.deepl.com/v2';
// Nota: se hai un piano DeepL Pro, usa https://api.deepl.com/v2

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
]);

const POLL_INTERVAL_MS = 1500;
const MAX_POLL_ATTEMPTS = 60; // ~90 secondi di attesa massima

// Aumenta il timeout della funzione serverless (richiede Vercel Pro o superiore
// per superare i 10s del piano Hobby). Su altri host, verifica il limite equivalente.
export const maxDuration = 90;

export async function POST(req: NextRequest) {
  const apiKey = process.env.DEEPL_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'DEEPL_API_KEY non configurata sul server.' }, { status: 500 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const targetLang = formData.get('targetLang') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'Nessun file fornito.' }, { status: 400 });
    }
    if (!targetLang) {
      return NextResponse.json({ error: 'Lingua di destinazione mancante.' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: 'Il file supera il limite di 10MB.' }, { status: 413 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Formato non supportato. Usa PDF, DOCX, PPTX o TXT.' },
        { status: 415 }
      );
    }

    // --- Fase 1: upload del documento ---
    const uploadForm = new FormData();
    uploadForm.append('file', file, file.name);
    uploadForm.append('target_lang', targetLang);

    const uploadRes = await fetch(`${DEEPL_BASE_URL}/document`, {
      method: 'POST',
      headers: { Authorization: `DeepL-Auth-Key ${apiKey}` },
      body: uploadForm,
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      console.error('Errore upload DeepL:', uploadRes.status, errText);
      return NextResponse.json({ error: 'Errore durante il caricamento del documento.' }, { status: 502 });
    }

    const { document_id, document_key } = await uploadRes.json();

    // --- Fase 2: polling dello stato ---
    let status = 'queued';
    let attempts = 0;
    while (status !== 'done' && attempts < MAX_POLL_ATTEMPTS) {
      await sleep(POLL_INTERVAL_MS);
      attempts++;

      const statusRes = await fetch(
        `${DEEPL_BASE_URL}/document/${document_id}?document_key=${document_key}`,
        { headers: { Authorization: `DeepL-Auth-Key ${apiKey}` } }
      );

      if (!statusRes.ok) {
        return NextResponse.json({ error: 'Errore durante il controllo dello stato.' }, { status: 502 });
      }

      const statusData = await statusRes.json();
      status = statusData.status;

      if (status === 'error') {
        return NextResponse.json({ error: 'Il servizio di traduzione ha restituito un errore.' }, { status: 502 });
      }
    }

    if (status !== 'done') {
      return NextResponse.json(
        { error: 'Tempo massimo di attesa superato. Riprova con un documento più piccolo.' },
        { status: 504 }
      );
    }

    // --- Fase 3: download del documento tradotto ---
    const resultRes = await fetch(
      `${DEEPL_BASE_URL}/document/${document_id}/result?document_key=${document_key}`,
      { headers: { Authorization: `DeepL-Auth-Key ${apiKey}` } }
    );

    if (!resultRes.ok) {
      return NextResponse.json({ error: 'Errore durante il download del documento tradotto.' }, { status: 502 });
    }

    const arrayBuffer = await resultRes.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${buildTranslatedFilename(file.name, targetLang)}"`,
      },
    });
  } catch (err) {
    console.error('Errore /api/translate-document:', err);
    return NextResponse.json({ error: 'Errore interno del server.' }, { status: 500 });
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildTranslatedFilename(original: string, targetLang: string) {
  const dot = original.lastIndexOf('.');
  if (dot === -1) return `${original}_${targetLang}`;
  return `${original.slice(0, dot)}_${targetLang}${original.slice(dot)}`;
}
