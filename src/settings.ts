import { PluginSettingTab, type SettingDefinitionItem, type Setting } from 'obsidian';
import { sponsorsSettingItems, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import { PRO_UI } from './pro';
import type TbxTermImportPlugin from './main';
import { helloSettingItems } from './hello/settings';
export interface TbxTermImportSettings { title: string }
export const DEFAULT_SETTINGS: TbxTermImportSettings = { title: 'Glossary' };
export function normalizeSettings(saved: Partial<TbxTermImportSettings> | null | undefined): TbxTermImportSettings {
 const raw = saved && typeof saved === 'object' && typeof saved.title === 'string' ? saved.title.trim().slice(0, 120) : '';
 const safe = raw && !/[\\/:*?"<>|#^[\]]/.test(raw) && !Array.from(raw).some((c) => c.charCodeAt(0) < 32) && raw !== '.' && raw !== '..';
 return { title: safe ? raw : DEFAULT_SETTINGS.title };
}
export class TbxTermImportSettingTab extends PluginSettingTab {
 constructor(app: ConstructorParameters<typeof PluginSettingTab>[0], public plugin: TbxTermImportPlugin) { super(app, plugin); }
 getSettingDefinitions(): SettingDefinitionItem[] {
 	// The product rows, then the "More from NoteMods" card (packages/hello).
 	return [...this.productSettingDefinitions(), ...helloSettingItems()];
 }

 productSettingDefinitions(): SettingDefinitionItem[] {
  return [
   { name: 'New glossary name', desc: 'The proposed note name. The importer adds a number if the name exists.', control: { type: 'text', key: 'title', defaultValue: DEFAULT_SETTINGS.title } },
   { name: 'Pro catalog value', visible: () => !this.plugin.pro || proNoticeKind(this.plugin.pro) === 'pitch', render: (setting: Setting) => { setting.settingEl.empty(); renderProValueCard(setting.settingEl, { pluginId: 'tbx-term-import', surface: 'settings', detail: PRO_UI.proSummary, proFeatures: ['Import multiple TBX term files in one run with separate summary reports', 'Merge later glossary imports by concept ID with a side-by-side change review', 'Keep fenced local merge metadata intact so future imports update cleanly'] }); } }, ...(this.plugin.pro ? sponsorsSettingItems(this.plugin.pro, PRO_UI) : []),
  ];
 }
 async setControlValue(key: string, value: unknown): Promise<void> {
  await super.setControlValue(key, value);
  this.plugin.settings = normalizeSettings(this.plugin.settings);
  await this.plugin.saveSettings();
 }
}
