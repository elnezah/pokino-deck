import { Injectable } from '@angular/core';
import { GetResult, Preferences } from '@capacitor/preferences';

// Local storage constants
/**
 * The amount of time (in seconds) for the cards to be flipped automatically
 */
export const lsKeyAutoflipTime = 'lsKeyAutoflipTime';

/**
 * The language selected by the user
 */
export const lsKeyUserLanguage = 'lsKeyUserLanguage';

/**
 * The volume for the voice that tells the cards
 */
export const lsKeyVoiceVolume = 'lsKeyVoiceVolume';

/**
 * The speed (rate) for the voice that tells the cards
 */
export const lsKeyVoiceSpeed = 'lsKeyVoiceSpeed';

/**
 * The pitch for the voice that tells the cards
 */
export const lsKeyVoicePitch = 'lsKeyVoicePitch';

/**
 * The volume for TTS voice type
 */
export const lsKeyVoiceType = 'lsKeyVoiceType';

/**
 * The status of the class DeckPage last time it was saved
 */
export const lsKeySavedDeck = 'lsKeySavedDeck';

@Injectable({
  providedIn: 'root',
})
export class DataRepositoryService {
  private static readonly TAG = 'DataRepositoryService';

  public constructor() {
    Preferences.migrate();
  }

  public async localStorageSet(key: string, value: string): Promise<void> {
    return await Preferences.set({ key, value });
  }

  public async localStorageCheck(key: string): Promise<GetResult> {
    return await Preferences.get({ key });
  }

  public async localStorageRemove(key: string): Promise<void> {
    return await Preferences.remove({ key });
  }
}
