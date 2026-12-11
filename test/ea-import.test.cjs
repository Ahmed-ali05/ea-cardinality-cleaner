// SPDX-License-Identifier: MIT
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { build, COMMANDS } = require('../tools/build-ea-import.cjs');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'scripts/pulisci-diagramma.js'), 'utf8');
const xml = build(source);

function decode(value) {
    return value.replace(/&#xA;/g, '\n').replace(/&#x9;/g, '\t').replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function rows() {
    return [...xml.matchAll(/<DataRow>([\s\S]*?)<\/DataRow>/g)].map(([, body]) =>
        Object.fromEntries([...body.matchAll(/<Column name="(\w+)" value="([^"]*)"\/>/g)].map(([, k, v]) => [k, decode(v)])));
}

test('Import file defines the four groups with the expected EA group types', () => {
    const groups = rows().filter(r => r.ScriptCategory === '3955A83E-9E54-4810-8053-FACC68CD4782');
    assert.deepEqual(groups.map(g => /Type="(\w+)"/.exec(g.Notes)[1]), ['DIAGRAM', 'CONTEXTLINK', 'CONTEXTELEMENT', 'CONTEXTPACKAGE']);
    assert.equal(new Set(groups.map(g => g.Script)).size, 4);
});
test('Each script is the exact standalone source, as JScript, inside its group', () => {
    const all = rows();
    const scripts = all.filter(r => r.ScriptCategory === '605A62F7-BCD0-4845-A8D0-7DC45B4D2E3F');
    assert.equal(scripts.length, 4);
    for (const [i, s] of scripts.entries()) {
        assert.equal(s.Script, source.replace(/\r/g, ''));
        assert.match(s.Notes, new RegExp('<Script Name="' + COMMANDS[i].script + '" Type="Internal" Language="JScript"/>'));
        assert.ok(all.some(g => g.ScriptName === s.ScriptAuthor && g.ScriptCategory.startsWith('3955')));
    }
});
test('Import file is well-formed and uses stable unique GUIDs', () => {
    assert.match(xml, /^<\?xml [^>]+\?>\n<RefData version="1\.0"[^>]*>\n\t<DataSet name="Automation Scripts" table="t_script"/);
    assert.doesNotMatch(xml.replace(/&(amp|lt|gt|quot|#xA|#x9);/g, ''), /&|<(?!\/?(RefData|DataSet|DataRow|Column)\b|\?xml)/);
    const guids = rows().map(r => r.ScriptName);
    assert.equal(new Set(guids).size, 8);
    guids.forEach(g => assert.match(g, /^\{[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}\}$/));
    assert.equal(build(source), xml);
});
test('Version matches in package.json and the script', () => {
    const version = require('../package.json').version;
    assert.match(source, new RegExp('^// EA Cardinality Cleaner ' + version.replace(/\./g, '\\.') + '\\n'));
    assert.match(source, new RegExp('var VERSION = "' + version.replace(/\./g, '\\.') + '";'));
});
