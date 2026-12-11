// SPDX-License-Identifier: MIT
// Builds one Enterprise Architect reference data file per language
// (Settings > Model > Transfer > Import Reference Data) that creates the four script groups,
// each holding the cleaning script and its undo variant:
//   dist/ea-cardinality-cleaner.xml     Italian
//   dist/ea-cardinality-cleaner-en.xml  English
// Both use the same fixed GUIDs, so importing one replaces the other (and earlier versions).
// Also writes the variants for manual installation (see FILES).
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const SCRIPT_GROUP_CATEGORY = '3955A83E-9E54-4810-8053-FACC68CD4782';
const SCRIPT_CATEGORY = '605A62F7-BCD0-4845-A8D0-7DC45B4D2E3F';
const LANGUAGES = ['it', 'en'];

// Group types as EA stores them in t_script.Notes; names per language.
const COMMANDS = [
    { type: 'DIAGRAM',
        it: { group: 'Cardinality Cleaner - Diagramma', script: 'Pulisci diagramma', undo: 'Annulla pulizia diagramma' },
        en: { group: 'Cardinality Cleaner - Diagram', script: 'Clean diagram', undo: 'Undo diagram cleaning' },
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E01}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E11}',
        undoGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E21}' },
    { type: 'CONTEXTLINK',
        it: { group: 'Cardinality Cleaner - Relazioni', script: 'Pulisci relazione', undo: 'Annulla pulizia relazione' },
        en: { group: 'Cardinality Cleaner - Relationships', script: 'Clean relationship', undo: 'Undo relationship cleaning' },
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E02}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E12}',
        undoGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E22}' },
    { type: 'CONTEXTELEMENT',
        it: { group: 'Cardinality Cleaner - Tabelle', script: 'Pulisci relazioni tabelle', undo: 'Annulla pulizia tabelle' },
        en: { group: 'Cardinality Cleaner - Tables', script: 'Clean table relationships', undo: 'Undo table cleaning' },
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E03}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E13}',
        undoGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E23}' },
    { type: 'CONTEXTPACKAGE',
        it: { group: 'Cardinality Cleaner - Pacchetti', script: 'Pulisci pacchetto', undo: 'Annulla pulizia pacchetto' },
        en: { group: 'Cardinality Cleaner - Packages', script: 'Clean package', undo: 'Undo package cleaning' },
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E04}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E14}',
        undoGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E24}' }
];

const SUFFIX = { 'it/clean': '', 'it/undo': ' - Annulla pulizia', 'en/clean': ' - English', 'en/undo': ' - Undo cleaning, English' };

// Every command is the same source with two switches: UNDO and LANG.
function variant(source, { undo = false, lang = 'it' } = {}) {
    const undoLine = /^(    var UNDO = )false;$/m;
    const langLine = /^(    var LANG = )"it";$/m;
    if (!undoLine.test(source)) throw new Error('The script must contain the line "    var UNDO = false;".');
    if (!langLine.test(source)) throw new Error('The script must contain the line "    var LANG = "it";".');
    if (!LANGUAGES.includes(lang)) throw new Error('Unknown language ' + lang);
    return source.replace(undoLine, '$1' + undo + ';').replace(langLine, '$1"' + lang + '";')
        .replace(/^(\/\/ EA Cardinality Cleaner [^\r\n]+)/, '$1' + SUFFIX[lang + '/' + (undo ? 'undo' : 'clean')]);
}
const undoVariant = source => variant(source, { undo: true });

// Same escaping as EA's own exporter: carriage returns dropped, newlines and tabs as entities.
function attr(value) {
    return String(value).replace(/\r/g, '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
        .replace(/\n/g, '&#xA;').replace(/\t/g, '&#x9;');
}

function row(id, columns) {
    const cells = Object.entries(columns)
        .map(([name, value]) => `\t\t\t<Column name="${name}" value="${attr(value)}"/>`).join('\n');
    return `\t\t<DataRow>\n\t\t\t<Column name="ScriptID" value="${id}"/>\n${cells}\n\t\t</DataRow>`;
}

function build(source, lang = 'it') {
    if (/[^\x00-\x7F]/.test(source)) throw new Error('The script must stay ASCII for EA import.');
    const rows = [];
    let id = 1;
    const clean = variant(source, { lang });
    const undo = variant(source, { lang, undo: true });
    for (const c of COMMANDS) {
        const n = c[lang];
        rows.push(row(id++, { ScriptCategory: SCRIPT_GROUP_CATEGORY, ScriptName: c.groupGuid,
            Notes: `<Group Type="${c.type}" Notes=""/>\n`, Script: n.group }));
        rows.push(row(id++, { ScriptCategory: SCRIPT_CATEGORY, ScriptName: c.scriptGuid, ScriptAuthor: c.groupGuid,
            Notes: `<Script Name="${n.script}" Type="Internal" Language="JScript"/>\n`, Script: clean }));
        rows.push(row(id++, { ScriptCategory: SCRIPT_CATEGORY, ScriptName: c.undoGuid, ScriptAuthor: c.groupGuid,
            Notes: `<Script Name="${n.undo}" Type="Internal" Language="JScript"/>\n`, Script: undo }));
    }
    return '<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n' +
        '<RefData version="1.0" exporter="EA.25">\n' +
        '\t<DataSet name="Automation Scripts" table="t_script" ' +
        'filter="ScriptName=\'#ScriptName#\' and ScriptCategory=\'#ScriptCategory#\'" stoplist=";ScriptID;">\n' +
        rows.join('\n') + '\n\t</DataSet>\n</RefData>\n';
}

// dist file -> content. scripts/pulisci-diagramma.js itself is the Italian cleaning script.
const FILES = {
    'ea-cardinality-cleaner.xml': source => build(source, 'it'),
    'ea-cardinality-cleaner-en.xml': source => build(source, 'en'),
    'annulla-pulizia.js': source => variant(source, { undo: true }),
    'cardinality-cleaner-en.js': source => variant(source, { lang: 'en' }),
    'undo-cleaning-en.js': source => variant(source, { lang: 'en', undo: true })
};

module.exports = { build, variant, undoVariant, COMMANDS, LANGUAGES, FILES };

if (require.main === module) {
    const root = path.join(__dirname, '..');
    const source = fs.readFileSync(path.join(root, 'scripts/pulisci-diagramma.js'), 'utf8');
    fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
    for (const [name, make] of Object.entries(FILES)) fs.writeFileSync(path.join(root, 'dist', name), make(source));
    console.log('Written dist/' + Object.keys(FILES).join(', dist/'));
}
