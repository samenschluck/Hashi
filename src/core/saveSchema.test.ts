import { describe, expect, it } from 'vitest';
import { STORAGE } from '../config/game.ts';
import { createDefaultSave, recordSolved, type SaveData } from './progression.ts';
import { DEFAULT_SKINS } from './skins.ts';
import { deserializeSave, migrateSave, serializeSave } from './saveSchema.ts';

const NOON = new Date(2026, 7, 19, 12, 0, 0).getTime();

function sampleSave(): SaveData {
  return recordSolved(createDefaultSave(NOON), {
    levelId: 'medium-0007',
    difficulty: 'medium',
    timeMs: 61_000,
    hintsUsed: 2,
    undosUsed: 0,
  });
}

describe('serializeSave / deserializeSave', () => {
  it('ueberlebt einen vollstaendigen Umlauf', () => {
    const save = sampleSave();
    const restored = deserializeSave(serializeSave(save), NOON);
    expect(restored).toEqual(save);
  });

  it('erkennt einen abgeschnittenen Text', () => {
    const text = serializeSave(sampleSave());
    expect(deserializeSave(text.slice(0, text.length - 20), NOON)).toBeNull();
  });

  it('erkennt nachtraeglich veraenderten Inhalt', () => {
    const text = serializeSave(sampleSave());
    expect(deserializeSave(text.replace('"balance":5', '"balance":999'), NOON)).toBeNull();
  });

  it('liefert null statt zu werfen, wenn gar kein Spielstand darin steht', () => {
    expect(deserializeSave('kein-spielstand', NOON)).toBeNull();
    expect(deserializeSave('', NOON)).toBeNull();
  });
});

describe('migrateSave', () => {
  it('macht aus Unsinn einen frischen Spielstand statt eines Absturzes', () => {
    for (const input of [null, undefined, 42, 'text', [], { schemaVersion: 'x' }]) {
      const save = migrateSave(input, NOON);
      expect(save.schemaVersion).toBe(STORAGE.schemaVersion);
      expect(save.levels).toEqual({});
    }
  });

  it('liest die Skin-Wahl Feld fuer Feld', () => {
    // Ein Stand von vor den Skins hat noch `solveEffect` und keine `skins`:
    // alles faellt auf „Nachtmeer", das alte Feld verschwindet.
    const old = migrateSave(
      { schemaVersion: 1, settings: { solveEffect: 'light-wave', sound: false } },
      NOON,
    );
    expect(old.settings.skins).toEqual(DEFAULT_SKINS);
    expect('solveEffect' in old.settings).toBe(false);
    expect(old.settings.sound).toBe(false);

    // Teilweise gefuellt, mit einer unbekannten Kennung und einer fremden Gruppe.
    const partial = migrateSave(
      {
        schemaVersion: 1,
        settings: { skins: { islands: 'forest', bridges: 'gibt-es-nicht', hats: 'ember' } },
      },
      NOON,
    );
    expect(partial.settings.skins).toEqual({ ...DEFAULT_SKINS, islands: 'forest' });
    expect('hats' in partial.settings.skins).toBe(false);

    // Und ein vollstaendiger Umlauf.
    const save = createDefaultSave(NOON);
    const chosen = {
      ...save,
      settings: { ...save.settings, skins: { ...DEFAULT_SKINS, menu: 'sakura', effect: 'ember' } },
    };
    expect(deserializeSave(serializeSave(chosen), NOON)).toEqual(chosen);
  });

  it('rettet, was lesbar ist, und ergaenzt den Rest', () => {
    const save = migrateSave(
      {
        schemaVersion: 1,
        settings: { locale: 'en', theme: 'unsinn', vibration: false },
        levels: {
          'easy-0001': { solved: true, bestTimeMs: 1234, hintsUsed: 1, undosUsed: 0 },
          kaputt: 'kein Objekt',
        },
        hints: { balance: 3 },
        stats: { solvedTotal: 7 },
      },
      NOON,
    );

    expect(save.settings.locale).toBe('en');
    expect(save.settings.vibration).toBe(false);
    // Ein alter Spielstand kennt das Feld nicht. Es muss auf `false` fallen,
    // sonst bliebe eine nie getroffene Sprachwahl fuer immer eingefroren — und
    // genau daran lag es, dass die App bei manchen Testern auf Deutsch startete.
    expect(save.settings.localeChosen).toBe(false);
    // Der Farbenblind-Modus ist eine bewusste Wahl — ein alter Spielstand
    // bekommt ihn nicht ungefragt eingeschaltet.
    expect(save.settings.colorblind).toBe(false);
    // Ein alter Spielstand enthaelt noch die entfernte Einstellung `theme`.
    // Sie wird stillschweigend verworfen, statt das Einlesen zu stoeren.
    expect('theme' in save.settings).toBe(false);
    expect(save.settings.sound).toBe(true);

    // Ein alter Spielstand kennt keine Sterne: er bekommt 0 und kann sie beim
    // naechsten Durchgang verdienen. Rueckwirkend zu bewerten waere geraten.
    expect(save.levels['easy-0001']).toEqual({
      solved: true,
      bestTimeMs: 1234,
      hintsUsed: 1,
      stars: 0,
    });
    expect(save.levels['kaputt']).toBeUndefined();

    expect(save.hints.balance).toBe(3);
    expect(save.stats.solvedTotal).toBe(7);
    expect(save.stats.solvedByDifficulty).toEqual({ easy: 0, medium: 0, hard: 0, expert: 0 });
  });

  it('verwirft Zwischenstaende mit ungueltigen Brueckenwerten', () => {
    const save = migrateSave(
      {
        schemaVersion: 1,
        inProgress: {
          gut: { counts: '01201', elapsedMs: 500 },
          schlecht: { counts: '0139', elapsedMs: 500 },
        },
      },
      NOON,
    );

    expect(save.inProgress['gut']).toEqual({ counts: '01201', elapsedMs: 500 });
    expect(save.inProgress['schlecht']).toBeUndefined();
  });

  it('beginnt bei einem Stand aus einer neueren App-Version neu', () => {
    const save = migrateSave(
      { schemaVersion: STORAGE.schemaVersion + 1, hints: { balance: 999 } },
      NOON,
    );
    expect(save.hints.balance).not.toBe(999);
  });

  it('laesst negative Werte nicht durch', () => {
    const save = migrateSave(
      { schemaVersion: 1, hints: { balance: -10 }, stats: { hintsSpent: -3 } },
      NOON,
    );
    expect(save.hints.balance).toBe(0);
    expect(save.stats.hintsSpent).toBe(0);
  });

  it('liest das Probe-Design und kuerzt ein zu langes Ende', () => {
    const three = 3 * 60 * 60 * 1000;
    expect(createDefaultSave(NOON).skinTrial).toBeNull();
    expect(migrateSave({ schemaVersion: 1 }, NOON).skinTrial).toBeNull();

    const ok = migrateSave(
      {
        schemaVersion: 1,
        clock: { lastSeenEpochMs: NOON },
        skinTrial: { setId: 'winter', untilMs: NOON + 1000, previous: { islands: 'forest' } },
      },
      NOON,
    );
    expect(ok.skinTrial).toEqual({
      setId: 'winter',
      untilMs: NOON + 1000,
      previous: { ...DEFAULT_SKINS, islands: 'forest' },
    });

    // Auch Serien- und Erfolgs-Sets lassen sich ausprobieren.
    expect(
      migrateSave({ schemaVersion: 1, skinTrial: { setId: 'gold', untilMs: NOON + 1 } }, NOON)
        .skinTrial?.setId,
    ).toBe('gold');

    // Farb-Sets, Einzelteile und Unbekanntes gibt es nicht zum Ausprobieren.
    for (const setId of ['ember', 'rope', 'gibt-es-nicht', 42]) {
      expect(
        migrateSave({ schemaVersion: 1, skinTrial: { setId, untilMs: NOON + 1 } }, NOON).skinTrial,
      ).toBeNull();
    }

    const tooLong = migrateSave(
      {
        schemaVersion: 1,
        clock: { lastSeenEpochMs: NOON },
        skinTrial: { setId: 'retro', untilMs: NOON + 100 * three },
      },
      NOON,
    );
    expect(tooLong.skinTrial?.untilMs).toBe(NOON + three);
  });

  it('rechnet Erfolgs-Zaehler fuer alte Staende nach und liest neue Feld fuer Feld', () => {
    const old = migrateSave(
      {
        schemaVersion: 1,
        settings: { skins: { islands: 'forest' } },
        levels: {
          'easy-0001': { solved: true, bestTimeMs: 1, hintsUsed: 0, stars: 3 },
          'expert-0001': { solved: true, bestTimeMs: 1, hintsUsed: 0, stars: 2 },
          'hard-0001': { solved: true, bestTimeMs: 1, hintsUsed: 2, stars: 1 },
        },
      },
      NOON,
    );
    expect(old.progress.cleanSolves).toBe(2);
    expect(old.progress.cleanExpertSolves).toBe(1);
    expect(old.progress.perfectSolves).toBe(1);
    expect(old.progress.bridgesBuilt).toBe(0);
    expect(old.progress.worn).toEqual(['night-sea', 'forest']);

    const fresh = migrateSave(
      {
        schemaVersion: 1,
        progress: {
          bridgesBuilt: 120.7,
          cleanSolves: -4,
          tutorialDone: true,
          lastPlayDay: '2026-12-09',
          worn: ['ember', 'gibt-es-nicht', 'ember'],
          fremd: 1,
        },
      },
      NOON,
    );
    expect(fresh.progress).toMatchObject({
      bridgesBuilt: 120,
      cleanSolves: 0,
      tutorialDone: true,
      lastPlayDay: '2026-12-09',
      worn: ['ember'],
    });
    expect('fremd' in fresh.progress).toBe(false);
  });

  it('verwirft ein Einzelteil in der falschen Gruppe', () => {
    const save = migrateSave(
      { schemaVersion: 1, settings: { skins: { bridges: 'rope', islands: 'rope' } } },
      NOON,
    );
    expect(save.settings.skins.bridges).toBe('rope');
    expect(save.settings.skins.islands).toBe(DEFAULT_SKINS.islands);
  });

  it('liest angesehene Designs und die Filter-Einstellung Feld fuer Feld', () => {
    const old = migrateSave({ schemaVersion: 1, settings: {} }, NOON);
    // Alter Stand: noch nie festgelegt, der Start entscheidet.
    expect(old.skinsSeen).toBeNull();
    expect(old.settings.skinsOwnedOnly).toBe(false);

    const save = migrateSave(
      {
        schemaVersion: 1,
        settings: { skinsOwnedOnly: true },
        skinsSeen: ['ember', 'gibt-es-nicht', 'ember', 42, 'rope'],
      },
      NOON,
    );
    expect(save.skinsSeen).toEqual(['ember', 'rope']);
    expect(save.settings.skinsOwnedOnly).toBe(true);
  });
});
