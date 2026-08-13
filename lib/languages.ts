export interface Language {
  code: string; // codice DeepL (target); per il source si antepone eventualmente
  label: string;
}

// Elenco basato sulle lingue supportate da DeepL (sottoinsieme rappresentativo).
// Vedi: https://developers.deepl.com/docs/resources/supported-languages
export const LANGUAGES: Language[] = [
  { code: 'BG', label: 'Bulgaro' },
  { code: 'CS', label: 'Ceco' },
  { code: 'DA', label: 'Danese' },
  { code: 'DE', label: 'Tedesco' },
  { code: 'EL', label: 'Greco' },
  { code: 'EN', label: 'Inglese' },
  { code: 'ES', label: 'Spagnolo' },
  { code: 'ET', label: 'Estone' },
  { code: 'FI', label: 'Finlandese' },
  { code: 'FR', label: 'Francese' },
  { code: 'HU', label: 'Ungherese' },
  { code: 'ID', label: 'Indonesiano' },
  { code: 'IT', label: 'Italiano' },
  { code: 'JA', label: 'Giapponese' },
  { code: 'KO', label: 'Coreano' },
  { code: 'LT', label: 'Lituano' },
  { code: 'LV', label: 'Lettone' },
  { code: 'NB', label: 'Norvegese' },
  { code: 'NL', label: 'Olandese' },
  { code: 'PL', label: 'Polacco' },
  { code: 'PT', label: 'Portoghese' },
  { code: 'RO', label: 'Rumeno' },
  { code: 'RU', label: 'Russo' },
  { code: 'SK', label: 'Slovacco' },
  { code: 'SL', label: 'Sloveno' },
  { code: 'SV', label: 'Svedese' },
  { code: 'TR', label: 'Turco' },
  { code: 'UK', label: 'Ucraino' },
  { code: 'ZH', label: 'Cinese' },
];

export const AUTO_DETECT: Language = { code: 'AUTO', label: 'Rileva lingua' };

export function languageLabel(code: string): string {
  if (code === 'AUTO') return AUTO_DETECT.label;
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}

export const SUPPORTED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
  'text/plain',
];

export const SUPPORTED_DOCUMENT_EXTENSIONS = ['.pdf', '.docx', '.pptx', '.txt'];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
