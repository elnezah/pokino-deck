import { beforeEach, describe, expect, it } from 'vitest';
import {
  DataRepositoryService,
  lsKeyAutoflipTime,
  lsKeySavedDeck,
  lsKeyUserLanguage,
  lsKeyVoicePitch,
  lsKeyVoiceSpeed,
  lsKeyVoiceType,
  lsKeyVoiceVolume,
} from './data-repository.service';

// Preferences runs its web implementation (backed by localStorage) under jsdom.
describe('DataRepositoryService', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the persisted key names (data integrity invariant)', () => {
    expect([
      lsKeyAutoflipTime,
      lsKeyUserLanguage,
      lsKeyVoiceVolume,
      lsKeyVoiceSpeed,
      lsKeyVoicePitch,
      lsKeyVoiceType,
      lsKeySavedDeck,
    ]).toEqual([
      'lsKeyAutoflipTime',
      'lsKeyUserLanguage',
      'lsKeyVoiceVolume',
      'lsKeyVoiceSpeed',
      'lsKeyVoicePitch',
      'lsKeyVoiceType',
      'lsKeySavedDeck',
    ]);
  });

  it('returns null for a key that was never saved', async () => {
    const repo = new DataRepositoryService();
    expect((await repo.localStorageCheck(lsKeyUserLanguage)).value).toBeNull();
  });

  it('stores values as strings and reads them back', async () => {
    const repo = new DataRepositoryService();
    await repo.localStorageSet(lsKeyAutoflipTime, (15).toString());
    await repo.localStorageSet(lsKeyUserLanguage, 'es');
    expect((await repo.localStorageCheck(lsKeyAutoflipTime)).value).toBe('15');
    expect((await repo.localStorageCheck(lsKeyUserLanguage)).value).toBe('es');
  });

  it('removes a value', async () => {
    const repo = new DataRepositoryService();
    await repo.localStorageSet(lsKeySavedDeck, '{}');
    await repo.localStorageRemove(lsKeySavedDeck);
    expect((await repo.localStorageCheck(lsKeySavedDeck)).value).toBeNull();
  });
});
