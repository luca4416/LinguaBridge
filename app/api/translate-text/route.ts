import { NextRequest, NextResponse } from 'next/server';

// Endpoint: POST /api/translate-text
// Body atteso: { text: string, sourceLang: string ("AUTO" | codice), targetLang: string }
// Risposta: { translatedText: string, detectedSourceLang?: string }

const DEEPL_API_URL = 'https://api-free.deepl.com/v2/translate';
// Limite giornaliero semplice per IP (protezione base contro abusi)
const DAILY_LIMIT = 2000;
const usage = new Map<string, { count: number; date: string }>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  return forwarded ? forwarded.split(',')[0].trim() : 'unknown';
}

function checkAndUpdateUsage(ip: string, chars: number): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const entry = usage.get(ip);
  if (!entry || entry.date !== today) {
    usage.set(ip, { count: chars, date: today });
    return true;
  }
  if (entry.count + chars > DAILY_LIMIT) {
    return false;
  }
  entry.count += chars;
  return true;
}
// Nota: se hai un piano DeepL Pro, usa https://api.deepl.com/v2/translate

export async function POST(req: NextRequest) {
  try {
    const { text, sourceLang, targetLang } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Il campo "text" è obbligatorio.' }, { status: 400 });
    }
    if (!targetLang) {
      return NextResponse.json({ error: 'Il campo "targetLang" è obbligatorio.' }, { status: 400 });
    }
    const ip = getClientIp(req);
    if (!checkAndUpdateUsage(ip, text.length)) {
      return NextResponse.json(
        { error: `Hai raggiunto il limite giornaliero di ${DAILY_LIMIT} caratteri. Riprova domani.` },
        { status: 429 }
      );
    }if (text.length > 5000) {
      return NextResponse.json({ error: 'Testo troppo lungo (max 5000 caratteri).' }, { status: 413 });
    }

    const apiKey = process.env.DEEPL_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'DEEPL_API_KEY non configurata sul server.' },
        { status: 500 }
      );
    }

    const params = new URLSearchParams();
    params.append('text', text);
    params.append('target_lang', targetLang);
    if (sourceLang && sourceLang !== 'AUTO') {
      params.append('source_lang', sourceLang);
    }

    const response = await fetch(DEEPL_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Errore DeepL:', response.status, errText);
      return NextResponse.json(
        { error: 'Errore del servizio di traduzione.' },
        { status: response.status }
      );
    }

    const data = await response.json();
    const translation = data.translations?.[0];

    return NextResponse.json({
      translatedText: translation?.text ?? '',
      detectedSourceLang: translation?.detected_source_language,
    });
  } catch (err) {
    console.error('Errore /api/translate-text:', err);
    return NextResponse.json({ error: 'Errore interno del server.' }, { status: 500 });
  }
}
