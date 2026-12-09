import { auth } from './lib/firebase';

type AssistantLocale = 'az' | 'en';
export interface GeminiResponse {
  text: string;
  tone: 'rəsmi' | 'dostyana' | 'dəstəkləyici';
  mood: string;
}

async function authenticatedPost(path: string, payload: Record<string, string>): Promise<Response> {
  const user = auth.currentUser;
  if (!user) throw new Error('sign_in_required');
  const token = await user.getIdToken();
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
    cache: 'no-store',
    signal: AbortSignal.timeout(18000),
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'sign_in_required' : 'unavailable');
  return response;
}

export async function fetchSpeechAudio(text: string, locale: AssistantLocale = 'az'): Promise<Response> {
  return authenticatedPost('/api/tts', { text, locale });
}

// Context is retained for existing callers but not transmitted to the processor.
export async function askGemini(prompt: string, _context: string = '', locale: AssistantLocale = 'az'): Promise<GeminiResponse> {
  try {
    const response = await authenticatedPost('/api/gemini', { prompt, locale });
    const data = await response.json();
    if (typeof data.text !== 'string' || !data.text) throw new Error('unavailable');
    return { text: data.text, tone: 'rəsmi', mood: locale === 'en' ? 'Information' : 'Məlumat' };
  } catch (error) {
    const signIn = error instanceof Error && error.message === 'sign_in_required';
    return {
      text: locale === 'en'
        ? (signIn ? 'Sign in with a verified email address to use the assistant.' : 'The assistant is unavailable right now. Use the service guide instead.')
        : (signIn ? 'Köməkçidən istifadə etmək üçün təsdiqlənmiş e-poçt ünvanı ilə daxil ol.' : 'Köməkçi hazırda işləmir. Xidmət bələdçisindən istifadə et.'),
      tone: 'rəsmi',
      mood: locale === 'en' ? 'Information' : 'Məlumat',
    };
  }
}
