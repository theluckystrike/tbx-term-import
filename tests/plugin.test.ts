import { describe, expect, it } from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import TbxTermImportPlugin from '../src/main';
import { DEFAULT_SETTINGS, normalizeSettings } from '../src/settings';
import manifest from '../manifest.json';

describe('TbxTermImportPlugin', () => {
	it('loads with default settings against an in-memory vault', async () => {
		const app = App.createConfigured__({ files: { 'notes/a.md': '# Hello world' } });
		const plugin = new TbxTermImportPlugin(app as never, manifest as never);
		await plugin.loadSettings();
		expect(plugin.settings).toEqual(DEFAULT_SETTINGS);
	});

	it('repairs bad saved settings', () => {
		expect(normalizeSettings({ title: 5 as never })).toEqual(DEFAULT_SETTINGS);
		expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
		expect(normalizeSettings({ title: 'folder\\bad' })).toEqual(DEFAULT_SETTINGS);
		expect(normalizeSettings({ title: '../escape' })).toEqual(DEFAULT_SETTINGS);
		expect(normalizeSettings({ title: 'bad\u0007title' })).toEqual(DEFAULT_SETTINGS);
	});

	it('enforces onunload lifecycle guards on modals, writes, and pending onload', async () => {
		const app = App.createConfigured__({ files: {} });
		const plugin = new TbxTermImportPlugin(app as never, manifest as never);
		const modal = plugin.openImport('single');
		expect(modal).not.toBeNull();
		expect(plugin.modals.size).toBe(1);
		plugin.onunload();
		expect(plugin.modals.size).toBe(0);
		expect(plugin.openImport('single')).toBeNull();
		const report = { version: 1 as const, source: 'en', target: 'fr', rows: [{ id: 'c1', source: ['a'], target: ['b'], definitions: [], missing: [] }], skipped: [], warnings: [] };
		await expect(plugin.writeGlossary('Glossary', 'a.tbx', report, 'single')).rejects.toThrow('closed');

		const plugin2 = new TbxTermImportPlugin(app as never, manifest as never);
		let finishLoad!: () => void;
		plugin2.loadData = () => new Promise<null>((resolve) => { finishLoad = () => resolve(null); });
		const loading = plugin2.onload();
		plugin2.onunload();
		finishLoad();
		await loading;
		expect(plugin2.pro).toBeNull();
	});
});
