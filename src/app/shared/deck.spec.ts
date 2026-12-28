import { describe, it, expect } from 'vitest';
import { TranslateService } from '@ngx-translate/core';
import { Deck } from './deck';

const translate = {} as TranslateService;

describe('Deck', () => {
  it('starts with 40 cards and nothing played', () => {
    const deck = new Deck(translate);
    expect(deck.pointer).toBe(-1);
    expect(deck.status).toEqual({ totalCards: 40, playedCars: 0, remainingCards: 40 });
  });

  it('maps ids to the Spanish deck (no 8s and 9s)', () => {
    const deck = new Deck(translate);
    const cards = deck.asCardArray();
    expect(cards[0].suit).toBe('oro');
    expect(cards[0].cardNumber).toBe(1);
    expect(cards[6].cardNumber).toBe(7);
    expect(cards[7].cardNumber).toBe(10);
    expect(cards[9].cardNumber).toBe(12);
    expect(cards[10].suit).toBe('basto');
    expect(cards[39].suit).toBe('copa');
    expect(new Set(cards.map((c) => c.id)).size).toBe(40);
  });

  it('draws cards in order and stops at the last one', () => {
    const deck = new Deck(translate);
    expect(deck.drawOne().id).toBe(0);
    expect(deck.drawOne().id).toBe(1);
    for (let i = 0; i < 60; i++) {
      deck.drawOne();
    }
    expect(deck.pointer).toBe(39);
    expect(deck.status.remainingCards).toBe(0);
  });

  it('shuffle keeps all 40 cards and resets the pointer', () => {
    const deck = new Deck(translate);
    deck.drawOne();
    deck.shuffle();
    expect(deck.pointer).toBe(-1);
    expect(deck.getRestoreObject().cardsArray.slice().sort((a, b) => a - b)).toEqual(
      Array.from({ length: 40 }, (_, i) => i)
    );
  });

  it('round-trips through the restore object (saved-deck format)', () => {
    const a = new Deck(translate);
    a.shuffle();
    a.drawOne();
    a.drawOne();
    const saved = JSON.parse(JSON.stringify(a.getRestoreObject()));
    expect(Object.keys(saved).sort()).toEqual(['cardsArray', 'pointer']);

    const b = new Deck(translate);
    expect(b.restoreDeck(saved)).toBe(true);
    expect(b.pointer).toBe(1);
    expect(b.getRestoreObject()).toEqual(a.getRestoreObject());
    expect(b.getCurrentCard().id).toBe(a.getCurrentCard().id);
  });

  it('reset sorts the deck again', () => {
    const deck = new Deck(translate);
    deck.shuffle();
    deck.reset();
    expect(deck.getRestoreObject().cardsArray).toEqual(Array.from({ length: 40 }, (_, i) => i));
  });
});
