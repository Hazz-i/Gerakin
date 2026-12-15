export interface GeminiVoiceOption {
  id: string;
  label: string;
  gender: 'Pria' | 'Wanita';
  tone: string;
}

export const GEMINI_VOICES: GeminiVoiceOption[] = [
  { id: 'Charon', label: 'Charon', gender: 'Pria', tone: 'Informatif & Tegas (Default)' },
  { id: 'Puck', label: 'Puck', gender: 'Pria', tone: 'Ceria & Energik' },
  { id: 'Fenrir', label: 'Fenrir', gender: 'Pria', tone: 'Antusias & Cepat' },
  { id: 'Orus', label: 'Orus', gender: 'Pria', tone: 'Tegas & Berwibawa' },
  { id: 'Kore', label: 'Kore', gender: 'Wanita', tone: 'Jernih & Profesional' },
  { id: 'Aoede', label: 'Aoede', gender: 'Wanita', tone: 'Hangat & Ramah' },
  { id: 'Leda', label: 'Leda', gender: 'Wanita', tone: 'Muda & Dinamis' },
  { id: 'Zephyr', label: 'Zephyr', gender: 'Wanita', tone: 'Cerah & Ringan' },
  { id: 'Achird', label: 'Achird', gender: 'Pria', tone: 'Ramah & Santai' },
  { id: 'Algenib', label: 'Algenib', gender: 'Pria', tone: 'Dalam & Tenang' },
  { id: 'Algieba', label: 'Algieba', gender: 'Pria', tone: 'Halus & Bercerita' },
  { id: 'Alnilam', label: 'Alnilam', gender: 'Pria', tone: 'Stabil & Formal' },
  { id: 'Autonoe', label: 'Autonoe', gender: 'Wanita', tone: 'Cerah & Ekspresif' },
  { id: 'Callirrhoe', label: 'Callirrhoe', gender: 'Wanita', tone: 'Santai & Natural' },
  { id: 'Despina', label: 'Despina', gender: 'Wanita', tone: 'Lembut & Rapi' },
  { id: 'Enceladus', label: 'Enceladus', gender: 'Pria', tone: 'Berbisik & Reflektif' },
  { id: 'Erinome', label: 'Erinome', gender: 'Wanita', tone: 'Jelas & Edukatif' },
  { id: 'Gacrux', label: 'Gacrux', gender: 'Wanita', tone: 'Dewasa & Bijak' },
  { id: 'Iapetus', label: 'Iapetus', gender: 'Pria', tone: 'Jernih & Lugas' },
  { id: 'Laomedeia', label: 'Laomedeia', gender: 'Wanita', tone: 'Lincah & Promo' },
  { id: 'Pulcherrima', label: 'Pulcherrima', gender: 'Wanita', tone: 'Tegas & Percaya Diri' },
  { id: 'Rasalgethi', label: 'Rasalgethi', gender: 'Pria', tone: 'Informatif & Santai' },
  { id: 'Sadachbia', label: 'Sadachbia', gender: 'Pria', tone: 'Hidup & Bersemangat' },
  { id: 'Sadaltager', label: 'Sadaltager', gender: 'Pria', tone: 'Pintar & Edukatif' },
  { id: 'Schedar', label: 'Schedar', gender: 'Pria', tone: 'Seimbang & Netral' },
  { id: 'Sulafat', label: 'Sulafat', gender: 'Wanita', tone: 'Hangat & Empatik' },
  { id: 'Umbriel', label: 'Umbriel', gender: 'Pria', tone: 'Kalem & Renungan' },
  { id: 'Vindemiatrix', label: 'Vindemiatrix', gender: 'Wanita', tone: 'Lembut & Menenangkan' },
  { id: 'Zubenelgenubi', label: 'Zubenelgenubi', gender: 'Pria', tone: 'Kasual & Akrab' },
  { id: 'Achernar', label: 'Achernar', gender: 'Wanita', tone: 'Halus & Elegan' },
];

export function previewVoiceSample(voice: GeminiVoiceOption) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(
    `Halo, ini contoh suara ${voice.label} dengan karakter ${voice.tone} untuk video Gerakin kamu.`
  );
  utter.lang = 'id-ID';
  utter.pitch = voice.gender === 'Wanita' ? 1.15 : 0.9;
  utter.rate = 1.02;
  window.speechSynthesis.speak(utter);
}
