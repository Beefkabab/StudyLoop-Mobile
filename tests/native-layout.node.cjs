const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// Structural route-entry checks, not a substitute for native device testing.
// Run: node --test tests/native-layout.node.cjs
const file = path.join(__dirname, '..', 'app', '_layout.tsx');
const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const functions = source.statements.filter(ts.isFunctionDeclaration);
const root = functions.find((node) => node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword));
const nodes = [];
function visit(node) { nodes.push(node); ts.forEachChild(node, visit); }
visit(source);

function tagName(node) {
  return ts.isJsxElement(node) ? node.openingElement.tagName.getText(source) : node.tagName.getText(source);
}
const elements = nodes.filter((node) => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node));

test('The native app has an explicit default root layout instead of the padded Router fallback', () => {
  assert.ok(root, 'app/_layout.tsx must export a default root component');
  const returned = root.body.statements.find(ts.isReturnStatement);
  const expression = ts.isParenthesizedExpression(returned.expression) ? returned.expression.expression : returned.expression;
  assert.equal(tagName(expression), 'View');
  assert.ok(elements.some((node) => tagName(node) === 'Slot'), 'Root must render the route slot');
});

test('The root does not consume safe-area insets or add padding before the header and tab bar', () => {
  const imports = source.statements.filter(ts.isImportDeclaration);
  assert.ok(!imports.some((node) => node.moduleSpecifier.text === 'react-native-safe-area-context'), 'ExpoRoot already supplies the provider; the application root must not add a padded safe area');
  assert.ok(!elements.some((node) => tagName(node) === 'SafeAreaView'));
  const properties = nodes.filter(ts.isPropertyAssignment);
  assert.ok(!properties.some((node) => /^(padding|margin)/.test(node.name.getText(source))));
  assert.ok(properties.some((node) => node.name.getText(source) === 'flex' && node.initializer.getText(source) === '1'));
  assert.ok(properties.some((node) => node.name.getText(source) === 'backgroundColor' && node.initializer.getText(source) === 'UI.surface'));
});

test('The light native interface requests dark status-bar text explicitly', () => {
  const statusBar = elements.find((node) => tagName(node) === 'StatusBar');
  assert.ok(statusBar);
  const props = statusBar.attributes.properties;
  const style = props.find((node) => ts.isJsxAttribute(node) && node.name.getText(source) === 'style');
  assert.equal(style.initializer.text, 'dark');
});
