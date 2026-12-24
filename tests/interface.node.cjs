const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

// Compile only the pure TypeScript helpers using the project's existing compiler.
// Separate Node suite: node --test tests/interface.node.cjs
const root = path.resolve(__dirname, '..');
const output = mkdtempSync(path.join(tmpdir(), 'studyloop-interface-'));
process.on('exit', () => rmSync(output, { recursive: true, force: true }));
const compilation = spawnSync(process.execPath, [
  require.resolve('typescript/bin/tsc'),
  path.join(root, 'constants/interface.ts'),
  '--target', 'ES2020', '--module', 'commonjs', '--skipLibCheck',
  '--rootDir', path.join(root, 'constants'), '--outDir', output,
], { cwd: root, encoding: 'utf8' });
assert.equal(compilation.status, 0, compilation.stdout + compilation.stderr);
const { filterStudyList, hasInstitutionWorkspace } = require(path.join(output, 'interface.js'));

const base = {
  id: 'local', title: 'Healthy Blood Study', summary: 'Immune profiling',
  city: 'Durham', state: 'NC', sponsorName: 'Triangle Research',
  locationType: 'in_person', healthyVolunteersAccepted: true,
  compensationAmount: 499, studyType: 'blood_draw',
};
const items = [
  base,
  { ...base, id: 'remote', title: 'Digital Sleep Study', locationType: 'remote', compensationAmount: 500, studyType: 'observational_survey' },
  { ...base, id: 'hybrid', locationType: 'hybrid', healthyVolunteersAccepted: false, compensationAmount: 650, studyType: 'clinical_trial' },
];
const ids = (result) => result.map((item) => item.id);

test('All preserves study order and object identity', () => {
  const result = filterStudyList(items, '', 'all');
  assert.deepEqual(ids(result), ['local', 'remote', 'hybrid']);
  assert.equal(result[0], base);
});

test('Search trims whitespace and ignores case', () => {
  assert.deepEqual(ids(filterStudyList(items, '  DIGITAL SLEEP  ', 'all')), ['remote']);
  assert.equal(filterStudyList(items, '   ', 'all').length, 3);
});

test('Search covers each of the five original fields', () => {
  for (const key of ['title', 'summary', 'city', 'state', 'sponsorName']) {
    assert.equal(filterStudyList([{ ...base, [key]: 'Unique Search Token' }], 'unique search token', 'all').length, 1, key);
  }
});

test('A nonmatching query returns an empty list', () => {
  assert.deepEqual(filterStudyList(items, 'not a study', 'all'), []);
});

test('Remote excludes local and hybrid studies', () => {
  assert.deepEqual(ids(filterStudyList(items, '', 'remote')), ['remote']);
});

test('Healthy volunteers excludes studies not accepting them', () => {
  assert.deepEqual(ids(filterStudyList(items, '', 'healthy')), ['local', 'remote']);
});

test('Paid $500+ includes exactly $500 and excludes $499', () => {
  assert.deepEqual(ids(filterStudyList(items, '', 'paid_high')), ['remote', 'hybrid']);
});

test('Clinical trials excludes other study types', () => {
  assert.deepEqual(ids(filterStudyList(items, '', 'clinical_trial')), ['hybrid']);
});

test('Search and selected filter combine rather than override one another', () => {
  assert.deepEqual(ids(filterStudyList(items, 'sleep', 'remote')), ['remote']);
  assert.deepEqual(ids(filterStudyList(items, 'sleep', 'clinical_trial')), []);
});

test('Filtering does not mutate the input data', () => {
  const frozen = Object.freeze(items.map((item) => Object.freeze({ ...item })));
  assert.equal(filterStudyList(frozen, 'durham', 'healthy').length, 2);
  assert.deepEqual(ids(frozen), ['local', 'remote', 'hybrid']);
});

test('Presentation guard rejects all missing identities and consumer roles', () => {
  for (const role of ['consumer', 'pi', 'coordinator']) {
    assert.equal(hasInstitutionWorkspace(role, null), false, role);
  }
  assert.equal(hasInstitutionWorkspace('consumer', { id: 'demo' }), false);
});

test('Presentation guard allows explicit investigator or coordinator demo identities', () => {
  assert.equal(hasInstitutionWorkspace('pi', { id: 'demo' }), true);
  assert.equal(hasInstitutionWorkspace('coordinator', { id: 'demo' }), true);
});

const { resolveInterfaceInsets } = require(path.join(output, 'interface.js'));

test('Native and standalone browser insets remain exact without synthetic status-bar padding', () => {
  const zero = { top: 0, bottom: 0, left: 0, right: 0 };
  const native = { top: 59, bottom: 34, left: 0, right: 0 };
  assert.equal(resolveInterfaceInsets(zero, false), zero);
  assert.equal(resolveInterfaceInsets(native, false), native);
});

test('Framed mobile preview reserves status-bar space when no parent insets arrive', () => {
  assert.deepEqual(resolveInterfaceInsets({ top: 0, bottom: 0, left: 0, right: 0 }, true), { top: 54, bottom: 20, left: 0, right: 0 });
});

test('Framed preview preserves larger device insets and side cutouts rather than adding padding twice', () => {
  const native = { top: 59, bottom: 34, left: 8, right: 9 };
  assert.deepEqual(resolveInterfaceInsets(native, true), native);
  assert.deepEqual(native, { top: 59, bottom: 34, left: 8, right: 9 });
});
