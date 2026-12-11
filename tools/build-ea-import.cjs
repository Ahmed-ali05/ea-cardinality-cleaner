// SPDX-License-Identifier: MIT
// Builds dist/ea-cardinality-cleaner.xml: an Enterprise Architect reference data file
// (Settings > Model > Transfer > Import Reference Data) that creates the four script groups,
// each holding the same standalone script. Fixed GUIDs make a later import replace them.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const SCRIPT_GROUP_CATEGORY = '3955A83E-9E54-4810-8053-FACC68CD4782';
const SCRIPT_CATEGORY = '605A62F7-BCD0-4845-A8D0-7DC45B4D2E3F';

// Group types as EA stores them in t_script.Notes.
const COMMANDS = [
    { group: 'Cardinality Cleaner - Diagramma', type: 'DIAGRAM', script: 'Pulisci diagramma',
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E01}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E11}' },
    { group: 'Cardinality Cleaner - Relazioni', type: 'CONTEXTLINK', script: 'Pulisci relazione',
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E02}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E12}' },
    { group: 'Cardinality Cleaner - Tabelle', type: 'CONTEXTELEMENT', script: 'Pulisci relazioni tabelle',
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E03}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E13}' },
    { group: 'Cardinality Cleaner - Pacchetti', type: 'CONTEXTPACKAGE', script: 'Pulisci pacchetto',
        groupGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E04}', scriptGuid: '{6F1C2A10-3B7E-4C51-9A0D-1E2B3C4D5E14}' }
];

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

function build(source) {
    if (/[^\x00-\x7F]/.test(source)) throw new Error('The script must stay ASCII for EA import.');
    const rows = [];
    let id = 1;
    for (const c of COMMANDS) {
        rows.push(row(id++, { ScriptCategory: SCRIPT_GROUP_CATEGORY, ScriptName: c.groupGuid,
            Notes: `<Group Type="${c.type}" Notes=""/>\n`, Script: c.group }));
        rows.push(row(id++, { ScriptCategory: SCRIPT_CATEGORY, ScriptName: c.scriptGuid, ScriptAuthor: c.groupGuid,
            Notes: `<Script Name="${c.script}" Type="Internal" Language="JScript"/>\n`, Script: source }));
    }
    return '<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n' +
        '<RefData version="1.0" exporter="EA.25">\n' +
        '\t<DataSet name="Automation Scripts" table="t_script" ' +
        'filter="ScriptName=\'#ScriptName#\' and ScriptCategory=\'#ScriptCategory#\'" stoplist=";ScriptID;">\n' +
        rows.join('\n') + '\n\t</DataSet>\n</RefData>\n';
}

module.exports = { build, COMMANDS };

if (require.main === module) {
    const root = path.join(__dirname, '..');
    const source = fs.readFileSync(path.join(root, 'scripts/pulisci-diagramma.js'), 'utf8');
    fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
    const target = path.join(root, 'dist/ea-cardinality-cleaner.xml');
    fs.writeFileSync(target, build(source));
    console.log('Written ' + path.relative(root, target));
}
