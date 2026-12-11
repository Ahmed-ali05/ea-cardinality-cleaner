// SPDX-License-Identifier: MIT
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { build, variant, undoVariant, COMMANDS, LANGUAGES, FILES } = require('../tools/build-ea-import.cjs');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'scripts/pulisci-diagramma.js'), 'utf8');
const xml = build(source);

function decode(value) {
    return value.replace(/&#xA;/g, '\n').replace(/&#x9;/g, '\t').replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function rows(text = xml) {
    return [...text.matchAll(/<DataRow>([\s\S]*?)<\/DataRow>/g)].map(([, body]) =>
        Object.fromEntries([...body.matchAll(/<Column name="(\w+)" value="([^"]*)"\/>/g)].map(([, k, v]) => [k, decode(v)])));
}

test('Import file defines the four groups with the expected EA group types', () => {
    const groups = rows().filter(r => r.ScriptCategory === '3955A83E-9E54-4810-8053-FACC68CD4782');
    assert.deepEqual(groups.map(g => /Type="(\w+)"/.exec(g.Notes)[1]), ['DIAGRAM', 'CONTEXTLINK', 'CONTEXTELEMENT', 'CONTEXTPACKAGE']);
    assert.equal(new Set(groups.map(g => g.Script)).size, 4);
});
test('Each group holds the cleaning script and its undo variant, in each language', () => {
    for (const lang of LANGUAGES) {
        const all = rows(build(source, lang));
        const groups = all.filter(r => r.ScriptCategory === '3955A83E-9E54-4810-8053-FACC68CD4782');
        const scripts = all.filter(r => r.ScriptCategory === '605A62F7-BCD0-4845-A8D0-7DC45B4D2E3F');
        assert.equal(scripts.length, 8);
        for (const [i, c] of COMMANDS.entries()) {
            const n = c[lang];
            const [clean, revert] = [scripts[2 * i], scripts[2 * i + 1]];
            assert.equal(groups[i].Script, n.group);
            assert.equal(clean.Script, variant(source, { lang }).replace(/\r/g, ''));
            assert.equal(revert.Script, variant(source, { lang, undo: true }).replace(/\r/g, ''));
            assert.match(clean.Notes, new RegExp('<Script Name="' + n.script + '" Type="Internal" Language="JScript"/>'));
            assert.match(revert.Notes, new RegExp('<Script Name="' + n.undo + '" Type="Internal" Language="JScript"/>'));
            assert.equal(clean.ScriptAuthor, c.groupGuid);
            assert.equal(revert.ScriptAuthor, c.groupGuid);
        }
    }
    assert.equal(variant(source), source); // The repository file is the Italian cleaning script.
});
test('Both languages use the same GUIDs, so importing one replaces the other', () => {
    const ids = text => rows(text).map(r => r.ScriptCategory + r.ScriptName);
    assert.deepEqual(ids(build(source, 'en')), ids(build(source, 'it')));
    assert.equal(FILES['ea-cardinality-cleaner.xml'](source), xml);
    assert.throws(() => variant(source, { lang: 'fr' }), /Unknown language/);
});
test('Each variant differs only in its header and the UNDO and LANG switches', () => {
    for (const lang of LANGUAGES) for (const undo of [false, true]) {
        const a = source.split('\n'), b = variant(source, { lang, undo }).split('\n');
        assert.equal(a.length, b.length);
        const diff = a.map((line, i) => [line, b[i]]).filter(([x, y]) => x !== y);
        const expected = [];
        if (undo || lang !== 'it') expected.push(/^\/\/ EA Cardinality Cleaner [\d.]+ - .+$/);
        assert.equal(diff.length, expected.length + (undo ? 1 : 0) + (lang !== 'it' ? 1 : 0));
        if (expected.length) assert.match(diff[0][1], expected[0]);
        if (undo) assert.ok(diff.some(d => d[1] === '    var UNDO = true;'));
        if (lang !== 'it') assert.ok(diff.some(d => d[1] === '    var LANG = "' + lang + '";'));
    }
    assert.equal(undoVariant(source), variant(source, { undo: true }));
    assert.throws(() => variant('var x = 1;'), /UNDO/);
});
test('Import file is well-formed and uses stable unique GUIDs', () => {
    assert.match(xml, /^<\?xml [^>]+\?>\n<RefData version="1\.0"[^>]*>\n\t<DataSet name="Automation Scripts" table="t_script"/);
    assert.doesNotMatch(xml.replace(/&(amp|lt|gt|quot|#xA|#x9);/g, ''), /&|<(?!\/?(RefData|DataSet|DataRow|Column)\b|\?xml)/);
    const guids = rows().map(r => r.ScriptName);
    assert.equal(new Set(guids).size, 12);
    guids.forEach(g => assert.match(g, /^\{[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}\}$/));
    assert.equal(build(source), xml);
});
test('Version matches in package.json and the script', () => {
    const version = require('../package.json').version;
    assert.match(source, new RegExp('^// EA Cardinality Cleaner ' + version.replace(/\./g, '\\.') + '\\n'));
    assert.match(source, new RegExp('var VERSION = "' + version.replace(/\./g, '\\.') + '";'));
});
