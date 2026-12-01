/**
 * Frontend logic tests for the collection picker (Manage Collections modal and New Model form), in a vm sandbox with a tiny fake DOM.
 * Run via: node tests/collections-ui-check.js (chained from `npm test`)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
let passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  catch (e) { console.error(`  \x1b[31m✗\x1b[0m ${name}\n    ${e.stack}`); process.exitCode = 1; }
}

const els = {};
const sandbox = {
  window: {}, document: {
    getElementById: id => els[id] || null, querySelector: () => null, querySelectorAll: () => [],
    createElement: () => ({ style: {}, classList: { add() {} }, appendChild() {} }),
    body: { appendChild() {}, setAttribute() {}, getAttribute: () => null, classList: { toggle() {}, add() {}, remove() {} }, style: {} },
    documentElement: { setAttribute() {}, getAttribute: () => null }, addEventListener() {},
  },
  localStorage: { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } },
  navigator: {}, location: { hash: '', search: '', pathname: '/', origin: 'https://vault.example', reload() {} }, history: { replaceState() {} },
  fetch: async () => ({ ok: true, status: 200, json: async () => ({}) }),
  FormData: class { constructor(form) { this.f = form.__fields || {}; } get(k) { return k in this.f ? this.f[k] : null; } getAll(k) { return [].concat(k in this.f ? this.f[k] : []); } has(k) { return k in this.f; } },
  URLSearchParams, encodeURIComponent, decodeURIComponent, console, setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
};
sandbox.window.document = sandbox.document; sandbox.window.localStorage = sandbox.localStorage; sandbox.window.location = sandbox.location; sandbox.window.history = sandbox.history;
const code = ['api', 'components', 'app'].map(f => fs.readFileSync(path.join(ROOT, `public/js/${f}.js`), 'utf8')).join('\n');
vm.createContext(sandbox);
vm.runInContext(`${code}\nthis.__API = API; this.__UI = UI; this.__App = App;`, sandbox);
const { __API: API, __UI: UI, __App: App } = sandbox;
App.currentUser = { id: 1, username: 'u', role: 'admin' };
App.toasts = []; App.toast = (m, t) => App.toasts.push([m, t || 'info']);
App.renderSidebarCollections = async () => { App.sidebarRefreshes = (App.sidebarRefreshes || 0) + 1; };

// fake picker DOM: input/button -> closest('.collection-picker') -> list/empty/name/private
function fakePicker(name, priv = false) {
  const list = { html: '', insertAdjacentHTML(pos, h) { assert.strictEqual(pos, 'afterbegin'); this.html = h + this.html; }, querySelector: sel => (sel === '.collection-picker-empty' ? empty : null) };
  const empty = { style: { display: '' } };
  const input = { value: name, focus() { input.focused = true; } };
  const box = { querySelector: sel => ({ '.collection-new-name': input, '.collection-new-private': { checked: priv }, '.collection-picker-list': list })[sel] || null };
  const btn = { closest: sel => (sel === '.collection-picker' ? box : null) };
  return { btn, input, list, empty };
}

(async () => {
  console.log('\nCollection picker UI');
  const projects = [{ id: 1, name: 'Toys', visibility: 'public' }, { id: 2, name: '<b>Secret</b>', visibility: 'private' }];

  await check('Picker lists collections (selected ones ticked, names escaped, private badge) with search and an inline create row', () => {
    const h = UI.collectionPicker(projects, [2]);
    assert.ok(/value="2"\s+checked/.test(h) && !/value="1"\s+checked/.test(h));
    assert.ok(h.includes('&lt;b&gt;Secret&lt;/b&gt;') && !h.includes('<b>Secret</b>') && h.includes('Private'));
    assert.ok(h.includes('placeholder="Search collections..."') && h.includes('collection-new-name') && h.includes('App.quickCreateCollection(this)'));
    assert.ok(!/name="[^"]*"[^>]*collection-new/.test(h) && !h.includes('name="collection-new'), 'create inputs are not submitted with the form');
  });

  await check('Manage Collections modal always offers creating one, even with no collections (no more detour to the collections view)', () => {
    const h = UI.collectionSelectForm([], [], 5);
    assert.ok(h.includes('collection-new-name') && h.includes('No collections yet') && h.includes('handleCollectionSelectionSubmit(event, 5)'));
    assert.ok(!h.includes('App.showCreateProject()'));
    assert.ok(UI.collectionSelectForm(projects, [], 5).includes('collection-picker-empty" style="display:none;'), 'empty hint hidden when there are collections');
  });

  await check('New Model form has a Collections section; the edit form does not', () => {
    const create = UI.modelForm(null, [], [], projects);
    assert.ok(create.includes('Collections (Optional)') && create.includes('name="project_ids" value="1"'));
    assert.ok(UI.modelForm(null, [], []).includes('collection-new-name'), 'still offers creating one when none exist');
    assert.ok(!UI.modelForm({ id: 3, name: 'm', tags: [] }, [], [], projects).includes('collection-picker'));
  });

  await check('quickCreateCollection creates, ticks the new collection at the top, hides the empty hint, clears the input and refreshes the sidebar', async () => {
    const calls = []; API.createProject = async d => (calls.push(d), { id: 9, name: d.name, visibility: d.visibility });
    const p = fakePicker('  New <i>Box</i>  ', true); App.sidebarRefreshes = 0;
    await App.quickCreateCollection(p.btn);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(calls)), [{ name: 'New <i>Box</i>', visibility: 'private' }]);
    assert.ok(/value="9"\s+checked/.test(p.list.html) && p.list.html.includes('&lt;i&gt;Box&lt;/i&gt;') && p.list.html.includes('Private'));
    assert.strictEqual(p.empty.style.display, 'none'); assert.strictEqual(p.input.value, ''); assert.strictEqual(App.sidebarRefreshes, 1);
    const q = fakePicker('Pub'); await App.quickCreateCollection(q.btn);
    assert.strictEqual(calls[1].visibility, 'public');
  });

  await check('quickCreateCollection ignores a blank name and reports API errors without changing the list', async () => {
    let n = 0; API.createProject = async () => { n++; throw new Error('boom'); };
    const blank = fakePicker('   '); await App.quickCreateCollection(blank.btn);
    assert.strictEqual(n, 0); assert.ok(blank.input.focused);
    App.toasts = []; const bad = fakePicker('X'); await App.quickCreateCollection(bad.btn);
    assert.strictEqual(bad.list.html, ''); assert.deepStrictEqual(JSON.parse(JSON.stringify(App.toasts.at(-1))), ['boom', 'error']); assert.strictEqual(bad.input.value, 'X');
  });

  await check('Collection cards: placeholder with no covers, full image for one, rounded 2x2 grid (padded with empty tiles) for two to four, at most four, escaped', () => {
    const card = (covers, extra = {}) => UI.projectCard({ id: 1, name: 'C', model_count: covers.length, visibility: 'public', sample_thumbnails: covers, ...extra });
    assert.ok(!card([]).includes('<img') && card([]).includes('<svg'));
    const one = card(['/uploads/a.jpg']); assert.ok(one.includes('src="/uploads/a.jpg"') && !one.includes('collection-cover-grid'));
    const three = card(['/uploads/a.jpg', '/uploads/b.jpg', '/uploads/c.jpg']);
    assert.ok(three.includes('collection-cover-grid') && three.includes('grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr') && three.includes('border-radius:8px'));
    assert.strictEqual((three.match(/<img/g) || []).length, 3); assert.strictEqual((three.match(/overflow:hidden/g) || []).length, 4, 'fourth tile is an empty placeholder');
    assert.strictEqual((card(['1', '2', '3', '4', '5', '6']).match(/<img/g) || []).length, 4);
    assert.ok(!card(['/x"onerror="alert(1)']).includes('"onerror="alert(1)'), 'cover URL escaped');
    assert.ok(card([], { thumbnail: 'own.png' }).includes('src="/uploads/own.png"'), 'an explicitly set collection thumbnail still wins');
  });

  const submit = fields => App.handleModelSubmit({ preventDefault() {}, target: { __fields: { name: 'M', description: '', print_tips: '', source_url: '', category_id: '', ...fields }, querySelectorAll: () => [] } }, null);
  const stub = () => { const log = { sync: [], nav: [] }; App.toasts = []; App.pendingFiles = []; App.pendingImport = null; App.sidebarRefreshes = 0;
    API.createModel = async () => ({ id: 42 }); API.syncModelProjects = async (...a) => { log.sync.push(a); }; App.closeModal = () => {}; App.navigate = p => log.nav.push(p); return log; };

  await check('Creating a model adds it to the ticked collections right after creation', async () => {
    const log = stub(); await submit({ project_ids: ['1', '9'] });
    assert.strictEqual(JSON.stringify(log.sync), JSON.stringify([[42, [1, 9]]]));
    assert.deepStrictEqual(log.nav, ['/models/42']); assert.strictEqual(App.sidebarRefreshes, 1);
  });

  await check('No collection ticked: no collection call; a failing collection call does not lose the new model', async () => {
    let log = stub(); await submit({}); assert.strictEqual(log.sync.length, 0); assert.deepStrictEqual(log.nav, ['/models/42']);
    log = stub(); API.syncModelProjects = async () => { throw new Error('nope'); };
    await submit({ project_ids: ['1'] });
    assert.deepStrictEqual(log.nav, ['/models/42']);
    assert.ok(App.toasts.some(t => t[1] === 'error' && /adding it to collections failed: nope/.test(t[0])));
  });

  await check('New Model dialog loads collections into the form; a failed load still opens the dialog', async () => {
    App.loadCache = async () => {}; App.cache = { categories: [], tags: [] }; App.libraryViewMode = 'grid';
    let opened = ''; App.openModal = (t, h) => { opened = h; };
    API.getProjects = async () => projects; await App.showCreateModel();
    assert.ok(opened.includes('Toys') && opened.includes('collection-picker'));
    API.getProjects = async () => { throw new Error('x'); }; opened = ''; await App.showCreateModel();
    assert.ok(opened.includes('collection-picker') && !opened.includes('Toys'));
  });

  console.log(`\n${passed} collection UI checks passed`);
})();
