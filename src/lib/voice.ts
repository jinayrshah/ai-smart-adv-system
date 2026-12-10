// Voice in and out for the Advisor.
// In: record with MediaRecorder (works on Android Chrome and iOS Safari) and let the
// server turn it into text with Whisper. Out: the phone's own text-to-speech voices.
import { useEffect, useRef, useState } from 'react';

const MAX_SECONDS = 60;
const BCP47: Record<string, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', gu: 'gu-IN', kn: 'kn-IN', te: 'te-IN' };

export const canRecord = () =>
  typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

function pickMime(): string {
  for (const m of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) {
    if (MediaRecorder.isTypeSupported?.(m)) return m;
  }
  return '';
}

/** Tap to start, tap to stop. Stops by itself after a minute. */
export function useRecorder(onDone: (audio: Blob) => void) {
  const [recording, setRecording] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const stop = () => {
    window.clearTimeout(timer.current);
    if (rec.current?.state === 'recording') rec.current.stop();
  };

  const start = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = pickMime();
    const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const parts: Blob[] = [];
    r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      setRecording(false);
      rec.current = null;
      if (parts.length) onDone(new Blob(parts, { type: r.mimeType || mime || 'audio/webm' }));
    };
    rec.current = r;
    r.start();
    setRecording(true);
    timer.current = window.setTimeout(stop, MAX_SECONDS * 1000);
  };

  useEffect(() => () => { window.clearTimeout(timer.current); rec.current?.stop(); }, []);
  return { recording, start, stop };
}

// ---------------------------------------------------------------- speaking

function voiceFor(lang: string): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null;
  const voices = speechSynthesis.getVoices();
  const find = (code: string) =>
    voices.find((v) => v.lang.replace('_', '-').toLowerCase() === (BCP47[code] || code).toLowerCase())
    || voices.find((v) => v.lang.toLowerCase().startsWith(code));
  // Marathi is written in Devanagari, so a Hindi voice reads it acceptably when no Marathi voice exists.
  return find(lang) || (lang === 'mr' ? find('hi') : null);
}

/** True once the phone has a voice for this language (voices load a moment after page start). */
export function useCanSpeak(lang: string): boolean {
  const [ok, setOk] = useState(() => !!voiceFor(lang));
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return;
    const check = () => setOk(!!voiceFor(lang));
    check();
    speechSynthesis.addEventListener?.('voiceschanged', check);
    return () => speechSynthesis.removeEventListener?.('voiceschanged', check);
  }, [lang]);
  return ok;
}

/** Plain text for reading aloud: no markdown symbols, links or tables. */
export function speakable(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^\s*\|?[-:| ]+\|[-:| ]*$/gm, ' ')
    .replace(/[|*_`#>~]/g, ' ')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Reads text aloud; calls onEnd when finished or stopped. Returns false if no voice. */
export function speak(text: string, lang: string, onEnd?: () => void): boolean {
  const voice = voiceFor(lang);
  if (!voice) return false;
  speechSynthesis.cancel();
  // Some engines stop on very long utterances, so read sentence groups one after another.
  const parts = speakable(text).split(/(?<=[.!?।])\s+/).filter(Boolean).reduce<string[]>((acc, s) => {
    if (acc.length && acc[acc.length - 1].length + s.length < 220) acc[acc.length - 1] += ' ' + s;
    else acc.push(s);
    return acc;
  }, []);
  if (!parts.length) return false;
  try {
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.95;
      if (i === parts.length - 1) { u.onend = () => onEnd?.(); u.onerror = () => onEnd?.(); }
      speechSynthesis.speak(u);
    });
  } catch {
    speechSynthesis.cancel();
    return false; // reading aloud is a convenience; never break the answer over it
  }
  return true;
}

export const stopSpeaking = () => { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); };
