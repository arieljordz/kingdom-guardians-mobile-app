import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { LevelResult } from '@/domain/progression';
import { migrations, runMigrations } from '@/infrastructure/database/migrations';
import { DEFAULT_SETTINGS } from '@/domain/settings';
import { EndlessRepository } from '@/infrastructure/repositories/EndlessRepository';
import { ProgressRepository } from '@/infrastructure/repositories/ProgressRepository';

import { SettingsRepository } from '@/infrastructure/repositories/SettingsRepository';

import { NodeDatabase } from '../support/nodeDatabase';

const ORDER = ['one', 'two', 'three'];

const victory = (levelId: string, changes: Partial<LevelResult> = {}): LevelResult => ({
  levelId,
  outcome: 'victory',
  stars: 2,
  score: 1000,
  livesRemaining: 12,
  ...changes,
});
const defeat = (levelId: string): LevelResult => ({
  levelId,
  outcome: 'defeat',
  stars: 0,
  score: 9999,
  livesRemaining: 0,
});

async function open(database = new NodeDatabase(), order = ORDER) {
  await runMigrations(database);
  const repository = new ProgressRepository(database, order);
  await repository.initialize();
  const find = async (levelId: string) =>
    (await repository.getAll()).find((progress) => progress.levelId === levelId);
  return { database, repository, find };
}

describe('migrations', () => {
  it('have unique versions in ascending order', () => {
    const versions = migrations.map((migration) => migration.version);
    expect(versions).toEqual([...new Set(versions)].sort((a, b) => a - b));
  });

  it('run once and can be repeated safely', async () => {
    const database = new NodeDatabase();
    await runMigrations(database);
    await runMigrations(database);
    expect(await database.all('SELECT version FROM schema_migrations')).toHaveLength(
      migrations.length,
    );
  });

  it('roll back completely when one fails, and keep existing data', async () => {
    const { database, find } = await open();
    const broken = {
      version: migrations.length + 1,
      sql: 'CREATE TABLE extra (id TEXT); INSERT INTO missing_table VALUES (1);',
    };
    await expect(runMigrations(database, [...migrations, broken])).rejects.toThrow();
    expect(await database.all("SELECT name FROM sqlite_master WHERE name = 'extra'")).toHaveLength(
      0,
    );
    expect(await database.all('SELECT version FROM schema_migrations')).toHaveLength(
      migrations.length,
    );
    expect(await find('one')).toMatchObject({ isUnlocked: true });
  });

  it('keep the progress of a player who updates from the first version', async () => {
    const database = new NodeDatabase();
    await runMigrations(database, migrations.slice(0, 1));
    await database.run("INSERT INTO player_profile (id) VALUES ('p')");
    await database.run(
      "INSERT INTO level_progress (player_id, level_id, unlocked, completed) VALUES ('p', 'one', 1, 1)",
    );
    const { find } = await open(database);
    expect(await find('one')).toMatchObject({ isCompleted: true });
    expect(await find('two')).toMatchObject({ isUnlocked: true });
    expect(await new EndlessRepository(database).getAll()).toEqual([]);
  });

  it('refuse save data from a newer version', async () => {
    const { database } = await open();
    await database.run('INSERT INTO schema_migrations (version) VALUES (99)');
    await expect(runMigrations(database)).rejects.toThrow(/newer version/);
  });
});

describe('first run', () => {
  it('creates one player with settings and only the first level unlocked', async () => {
    const { database, repository } = await open();
    await repository.initialize();
    for (const table of ['player_profile', 'player_settings', 'player_statistics']) {
      expect(await database.all(`SELECT * FROM ${table}`)).toHaveLength(1);
    }
    expect(await repository.getAll()).toEqual([
      {
        levelId: 'one',
        isUnlocked: true,
        isCompleted: false,
        bestStars: 0,
        bestScore: 0,
        bestLivesRemaining: 0,
        attempts: 0,
      },
    ]);
  });
});

describe('saving results', () => {
  it('saves a victory and unlocks only the next level', async () => {
    const { repository, find } = await open();
    await repository.saveResult(victory('one'));
    expect(await find('one')).toMatchObject({
      isCompleted: true,
      bestStars: 2,
      bestScore: 1000,
      bestLivesRemaining: 12,
      attempts: 1,
    });
    expect(await find('two')).toMatchObject({ isUnlocked: true, isCompleted: false });
    expect(await find('three')).toBeUndefined();
  });

  it('never lowers a best result, and does raise it', async () => {
    const { repository, find } = await open();
    await repository.saveResult(victory('one', { stars: 3, score: 2000, livesRemaining: 20 }));
    await repository.saveResult(victory('one', { stars: 1, score: 500, livesRemaining: 3 }));
    await repository.saveResult(defeat('one'));
    expect(await find('one')).toMatchObject({
      isCompleted: true,
      bestStars: 3,
      bestScore: 2000,
      bestLivesRemaining: 20,
      attempts: 3,
    });
    await repository.saveResult(victory('one', { score: 2500 }));
    expect(await find('one')).toMatchObject({ bestStars: 3, bestScore: 2500 });
  });

  it('counts a defeat without completing, scoring or unlocking', async () => {
    const { repository, find } = await open();
    await repository.saveResult(defeat('one'));
    expect(await find('one')).toMatchObject({ isCompleted: false, bestScore: 0, attempts: 1 });
    expect(await find('two')).toBeUndefined();
  });

  it('rejects locked and unknown levels', async () => {
    const { repository, find } = await open();
    await expect(repository.saveResult(victory('three'))).rejects.toThrow(/not unlocked/);
    await expect(repository.saveResult(defeat('nowhere'))).rejects.toThrow(/not unlocked/);
    expect(await find('three')).toBeUndefined();
  });

  it('saves nothing if the unlock fails', async () => {
    const { database, repository, find } = await open();
    await database.exec(`
      CREATE TRIGGER block_unlock BEFORE INSERT ON level_progress
      BEGIN SELECT RAISE(ABORT, 'blocked'); END;
    `);
    await expect(repository.saveResult(victory('one'))).rejects.toThrow(/blocked/);
    expect(await find('one')).toMatchObject({ isCompleted: false, attempts: 0 });
  });

  it('accepts a victory on the last level', async () => {
    const { repository, find } = await open();
    for (const levelId of ORDER) await repository.saveResult(victory(levelId));
    expect(await find('three')).toMatchObject({ isCompleted: true });
  });
});

describe('endless records', () => {
  const run = (wavesCompleted: number, score: number, mapId = 'map') =>
    ({ outcome: 'endless', mapId, wavesCompleted, score }) as const;

  it('keep the most waves, and then the highest score', async () => {
    const { database } = await open();
    const endless = new EndlessRepository(database);
    const best = async () => (await endless.getAll())[0];
    await endless.save(run(5, 100));
    await endless.save(run(4, 900));
    await endless.save(run(5, 90));
    expect(await best()).toEqual({ mapId: 'map', bestWaves: 5, bestScore: 100 });
    await endless.save(run(5, 120));
    expect(await best()).toMatchObject({ bestWaves: 5, bestScore: 120 });
    // More waves win even with a lower score.
    await endless.save(run(6, 80));
    expect(await best()).toMatchObject({ bestWaves: 6, bestScore: 80 });
  });

  it('are separate for each map, and skip runs without a completed wave', async () => {
    const { database } = await open();
    const endless = new EndlessRepository(database);
    await endless.save(run(3, 10, 'first'));
    await endless.save(run(7, 20, 'second'));
    await endless.save(run(0, 50, 'third'));
    expect((await endless.getAll()).map(({ mapId }) => mapId).sort()).toEqual(['first', 'second']);
  });

  it('do not touch the campaign, and are deleted with it', async () => {
    const { database, repository } = await open();
    const endless = new EndlessRepository(database);
    const before = await repository.getAll();
    await endless.save(run(12, 300));
    expect(await repository.getAll()).toEqual(before);
    await repository.reset();
    expect(await endless.getAll()).toEqual([]);
  });
});

describe('settings', () => {
  const changed = {
    isMusicEnabled: false,
    musicVolume: 0.3,
    isSfxEnabled: false,
    sfxVolume: 1,
    isHapticsEnabled: false,
    hasReducedEffects: true,
  };

  it('start with the documented defaults', async () => {
    const { database } = await open();
    expect(await new SettingsRepository(database).get()).toEqual(DEFAULT_SETTINGS);
  });

  it('are saved, and survive restarting and deleting progress', async () => {
    const { database, repository } = await open();
    await new SettingsRepository(database).save(changed);
    await open(database);
    await repository.reset();
    expect(await new SettingsRepository(database).get()).toEqual(changed);
  });

  it('reject a volume outside 0 to 1', async () => {
    const { database } = await open();
    const settings = new SettingsRepository(database);
    await expect(settings.save({ ...changed, sfxVolume: 1.5 })).rejects.toThrow();
    expect(await settings.get()).toEqual(DEFAULT_SETTINGS);
  });
});

describe('reopening and resetting', () => {
  let folder: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'kg-save-'));
  });
  afterEach(() => rmSync(folder, { recursive: true }));

  it('keeps progress after closing and reopening the file', async () => {
    const path = join(folder, 'save.db');
    const first = await open(new NodeDatabase(path));
    await first.repository.saveResult(victory('one'));
    const before = await first.repository.getAll();
    first.database.close();

    const second = await open(new NodeDatabase(path));
    expect(await second.repository.getAll()).toEqual(before);
    second.database.close();
  });

  it('opens a level that an update adds after a completed one', async () => {
    const { database, repository } = await open(new NodeDatabase(), ['one']);
    await repository.saveResult(victory('one'));
    const updated = await open(database, ['one', 'two']);
    expect(await updated.find('two')).toMatchObject({ isUnlocked: true });
  });

  it('returns to the first-run state on reset', async () => {
    const { database, repository } = await open();
    const fresh = await repository.getAll();
    await repository.saveResult(victory('one'));
    await repository.reset();
    expect(await repository.getAll()).toEqual(fresh);
    expect(await database.all('SELECT * FROM player_settings')).toHaveLength(1);
  });
});
