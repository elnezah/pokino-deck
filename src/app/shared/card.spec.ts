import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { TranslateService } from '@ngx-translate/core';
import { Card } from './card';

// TTS is exercised through the plugin's web implementation (Capacitor plugin
// proxies cannot be spied on), so the browser speech API is what gets stubbed.
interface Utterance {
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  onend?: () => void;
}
const utterances: Utterance[] = [];
const speechStub = {
  speak: vi.fn((u: Utterance) => {
    utterances.push(u);
    u.onend?.();
  }),
  cancel: vi.fn(),
  getVoices: vi.fn(() => []),
};

function makeCard(currentLang: string | null): Card {
  const translate = {
    instant: (key: string) => key,
    getCurrentLang: () => currentLang,
  } as unknown as TranslateService;
  const card = new Card(translate);
  card.id = 0;
  card.suit = 'oro';
  card.cardNumber = 3;
  return card;
}

describe('Card.speak', () => {
  beforeAll(() => {
    (window as unknown as Record<string, unknown>)['speechSynthesis'] = speechStub;
    (window as unknown as Record<string, unknown>)['SpeechSynthesisUtterance'] = class {
      public text = '';
    };
  });

  beforeEach(() => {
    utterances.length = 0;
    speechStub.speak.mockClear();
  });

  it('infers es-ES when the app language is Spanish', async () => {
    await makeCard('es').speak();
    expect(utterances[0].lang).toBe('es-ES');
  });

  it('falls back to en-GB for any other language', async () => {
    await makeCard('en').speak();
    expect(utterances[0].lang).toBe('en-GB');
  });

  it('uses the voice language and settings chosen by the user', async () => {
    await makeCard('es').speak('fr-FR', 1.5, 0.8, 0.5);
    expect(utterances[0]).toMatchObject({ lang: 'fr-FR', rate: 1.5, pitch: 0.8, volume: 0.5 });
  });

  it('does nothing for an incomplete card', async () => {
    const card = makeCard('es');
    card.suit = undefined as never;
    await card.speak();
    expect(speechStub.speak).not.toHaveBeenCalled();
  });
});
