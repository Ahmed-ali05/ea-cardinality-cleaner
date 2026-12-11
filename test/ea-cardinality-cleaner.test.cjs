// SPDX-License-Identifier: MIT
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const source = fs.readFileSync(path.join(__dirname, '../scripts/pulisci-diagramma.js'), 'utf8');
const { variant } = require('../tools/build-ea-import.cjs');
const undoSource = variant(source, { undo: true });
const geometry = 'SX=17;SY=-5;EDGE=3;$LLB=CX=10:HDN=1:CLR=-1;LRB=HDN=1;LLT=HDN=0;LRT=;LMT=HDN=0:OX=55;LMB=;IRHS=;ILHS=;';
const labels = ['LLB','LRB','LLT','LRT','LMT','LMB','IRHS','ILHS'];
function row(id, hidden=false, ends=[100+id,200+id]) {
    return {id,geometry,style:'Mode=3;Color=16;HideLabels=1;',hidden,client:ends[0],supplier:ends[1]};
}
function fixture(rows=[row(1),row(2)], style='Other=1;SuppConnectorLabels=1;') {
    return {rows,style,outputs:[],calls:[],linkUpdates:0,diagramUpdates:0,reloads:0,
        dialogs:0,input:0,files:0,connectorReads:0,failIds:new Set(),readFailIds:new Set(),indexFail:new Set()};
}
function flag(text,label) {
    const segment = new RegExp('(?:^|;)\\$?'+label+'=([^;]*)').exec(text);
    const match = segment && /(?:^|:)HDN=([^:]*)/.exec(segment[1]);
    return match ? match[1] : null;
}
function collection(items) { return {Count:items.length,GetAt:i=>items[i]}; }
function eaPackage(name, diagrams=[], packages=[]) {
    return {Name:name,Diagrams:collection(diagrams.map(([id,n])=>({DiagramID:id,Name:n}))),Packages:collection(packages)};
}
// Connector tagged values as EA stores them: a new tag exists once Update() succeeds.
function tagged(s,id) {
    s.tags=s.tags||{};const list=s.tags[id]=s.tags[id]||[];
    const view=list.slice();
    return {
        get Count() {return view.length;},
        GetAt:i=>view[i],
        AddNew(name) {
            const tag={Name:name,Value:'',GetLastError:()=> 'tag locked',
                Update() {if(s.failTags)return false;if(!list.includes(tag)){list.push(tag);view.push(tag);}s.tagUpdates=(s.tagUpdates||0)+1;return true;}};
            return tag;
        },
        DeleteAt(i) {if(s.failTagDelete)throw Error('tag delete failed');list.splice(list.indexOf(view[i]),1);},
        Refresh() {view.splice(0,view.length,...list);}
    };
}
function backups(s,diagram=7) {
    return Object.entries(s.tags||{}).flatMap(([id,list])=>list.filter(t=>t.Name==='CardinalityCleaner:'+diagram).map(t=>[Number(id),t.Value]));
}
function execute(s, undo=false, lang='it') {
    const store=id=>id===7?s:s.extra&&s.extra[id];
    function diagram(id) {
        const d=store(id);
        if(!d) return null;
        return {
            DiagramID:id,Name:id===7?'Tabelle':'Diagramma '+id,StyleEx:d.style,
            get SelectedConnector() { throw Error('Selection must come from the right-clicked item'); },
            get SelectedObjects() {
                if (s.selectionFail) throw Error('selection unavailable');
                return collection((s.selectedElements||[]).map(id=>({ElementID:id})));
            },
            DiagramLinks:{Count:d.rows.length,GetAt(i) {
                if (s.indexFail.has(i)) throw Error('unreadable instance');
                const r=d.rows[i];
                const link={ConnectorID:r.id,Style:r.style,IsHidden:r.hidden,
                    Update() {
                        if (s.failIds.has(r.id)) return false;
                        r.geometry=this.Geometry;r.style=this.Style;s.linkUpdates++;return true;
                    },GetLastError:()=> 'access denied'};
                let current=r.geometry;
                Object.defineProperty(link,'Geometry',{
                    get() {if(s.readFailIds.has(r.id)) throw Error('geometry unreadable');return current;},
                    set(v) {current=v;}
                });
                Object.defineProperty(link,'HiddenLabels',{
                    get() {return /(?:^|;)HideLabels=1(?:;|$)/.test(this.Style);},
                    set(hidden) {this.Style=this.Style.replace(/(^|;)HideLabels=[^;]*/g,'$1')+'HideLabels='+(hidden?'1':'0')+';';}
                });
                return link;
            }},
            Update() {if(s.failDiagram) return false;d.style=this.StyleEx;s.diagramUpdates++;return true;},
            GetLastError:()=> 'diagram locked'
        };
    }
    const allRows=()=>[...s.rows,...Object.values(s.extra||{}).flatMap(d=>d.rows)];
    const context={
        Repository:{
            GetCurrentDiagram:()=>s.noDiagram?null:diagram(7),
            GetContextItemType() {if(s.contextFail)throw Error('no context');return s.contextType||0;},
            GetContextObject:()=>s.contextObject||null,
            SaveDiagram(id) {s.calls.push('save:'+id);if(s.failSave) throw Error('save failed');if(s.onSave)s.onSave();},
            GetDiagramByID(id) {s.calls.push('read:'+id);if(s.failDiagramIds&&s.failDiagramIds.has(id))throw Error('diagram unreadable');
                return s.missingAfterSave?null:diagram(id);},
            GetConnectorByID(id) {
                s.connectorReads++;const r=allRows().find(x=>x.id===id);
                return r?Object.freeze({ConnectorID:id,ClientID:r.client,SupplierID:r.supplier,TaggedValues:tagged(s,id)}):null;
            },
            ReloadDiagram(id) {s.calls.push('reload:'+id);s.reloads++;if(s.failReload)throw Error('refresh failed');}
        },
        Session:{Output(text) {if(s.failLog)throw Error('output unavailable');s.outputs.push(text);},
            Input() {s.input++;throw Error('No input allowed');},Prompt() {s.dialogs++;throw Error('No dialogs allowed');}},
        ActiveXObject() {s.files++;throw Error('No file or shell COM access allowed');}
    };
    vm.runInNewContext(lang!=='it'?variant(source,{undo,lang}):undo?undoSource:source,context);
    assert.equal(s.input,0);assert.equal(s.dialogs,0);assert.equal(s.files,0);
}
function assertClean(r) {
    for(const label of labels)assert.equal(flag(r.geometry,label),['LLB','LRB'].includes(label)?'0':'1');
}

test('No open diagram logs guidance without modal UI or saves',()=>{
    const s=fixture();s.noDiagram=true;execute(s);
    assert.equal(s.calls.length,0);assert.match(s.outputs[0],/Apri un diagramma/);
});
test('Clean keeps both cardinalities and preserves hidden relationships, positions and styles',()=>{
    const s=fixture([row(1),row(2),row(3,true)]);execute(s);
    for(const r of s.rows.slice(0,2)) {
        assertClean(r);assert.match(r.geometry,/SX=17;SY=-5;EDGE=3;/);assert.match(r.geometry,/OX=55/);
        assert.match(r.style,/Color=16/);assert.match(r.style,/Mode=3/);
    }
    assert.equal(s.rows[2].geometry,geometry);assert.match(s.rows[2].style,/HideLabels=1/);
    assert.match(s.style,/Other=1;SuppConnectorLabels=0/);assert.equal(s.reloads,1);
    assert.match(s.outputs.at(-1),/Aggiornate: 2/);
});
test('Repeated clean makes no database updates or diagram reloads',()=>{
    const s=fixture();execute(s);const updates=s.linkUpdates;const diagramUpdates=s.diagramUpdates;const reloads=s.reloads;
    execute(s);assert.equal(s.linkUpdates,updates);assert.equal(s.diagramUpdates,diagramUpdates);assert.equal(s.reloads,reloads);
    assert.match(s.outputs.at(-1),/Aggiornate: 0; gia' corrette: 2/);
});
test('Absent or empty geometry gets the required flags',()=>{
    const s=fixture([row(1),row(2)],'Other=1;');s.rows[0].geometry=null;s.rows[1].geometry='';execute(s);
    s.rows.forEach(assertClean);assert.equal(s.diagramUpdates,0);assert.equal(s.style,'Other=1;');
});
test('Dollar-prefixed and plain LLB geometries keep unrelated fields',()=>{
    const s=fixture([row(1),row(2)]);s.rows[1].geometry=geometry.replace('$LLB=','LLB=');execute(s);
    s.rows.forEach(assertClean);assert.match(s.rows[0].geometry,/\$LLB=CX=10:HDN=0:CLR=-1/);
    assert.match(s.rows[1].geometry,/;LLB=CX=10:HDN=0:CLR=-1/);
});
test('One failed Update does not prevent later relationships from cleaning',()=>{
    const s=fixture();s.failIds.add(1);execute(s);
    assert.equal(s.rows[0].geometry,geometry);assertClean(s.rows[1]);assert.equal(s.reloads,1);
    assert.match(s.outputs.at(-1),/Aggiornate: 1; gia' corrette: 0; errori: 1/);
});
test('Unreadable geometry on one link does not prevent cleaning the next',()=>{
    const s=fixture();s.readFailIds.add(1);execute(s);
    assert.equal(s.rows[0].geometry,geometry);assertClean(s.rows[1]);assert.match(s.outputs.at(-1),/errori: 1/);
});
test('An unreadable collection entry is skipped, without aborting the remaining entries',()=>{
    const s=fixture();s.indexFail.add(0);execute(s);
    assert.equal(s.rows[0].geometry,geometry);assertClean(s.rows[1]);assert.match(s.outputs.at(-1),/errori: 1/);
});
test('A locked diagram with global label suppression prevents ineffective link writes',()=>{
    const s=fixture();s.failDiagram=true;execute(s);
    assert.equal(s.linkUpdates,0);assert.equal(s.diagramUpdates,0);assert.equal(s.rows[0].geometry,geometry);
    assert.equal(s.reloads,1);assert.match(s.outputs.at(-1),/diagram locked/);
});
test('No visible relationships leave global settings unchanged',()=>{
    const s=fixture([row(1,true)]);execute(s);
    assert.equal(s.linkUpdates,0);assert.equal(s.diagramUpdates,0);assert.equal(s.reloads,0);
    assert.match(s.outputs[0],/Nessuna relazione visibile/);
});
test('Save failure stops before modifying labels',()=>{
    const s=fixture();s.failSave=true;execute(s);
    assert.equal(s.linkUpdates,0);assert.equal(s.diagramUpdates,0);assert.equal(s.reloads,0);
    assert.match(s.outputs.at(-1),/save failed/);
});
test('Diagram disappearing after save produces a diagnostic without writes',()=>{
    const s=fixture();s.missingAfterSave=true;execute(s);
    assert.equal(s.linkUpdates,0);assert.equal(s.diagramUpdates,0);assert.match(s.outputs.at(-1),/non e' disponibile/);
});
test('Pending diagram edits are saved before reading links and reloading once',()=>{
    const s=fixture();s.onSave=()=>{s.rows.push(row(3));};execute(s);
    assert.equal(s.rows.length,3);s.rows.forEach(assertClean);assert.deepEqual(s.calls,['save:7','read:7','reload:7']);
});
test('Refresh failure leaves successful updates intact and logs the limitation',()=>{
    const s=fixture();s.failReload=true;execute(s);
    s.rows.forEach(assertClean);assert.match(s.outputs.at(-1),/Aggiornate: 2.*errori: 1/);
});
test('A broken output pane cannot prevent cleanup',()=>{
    const s=fixture();s.failLog=true;s.failIds.add(1);execute(s);
    assertClean(s.rows[1]);assert.equal(s.reloads,1);
});
test('Many failures cap diagnostic output without stopping the iteration',()=>{
    const s=fixture(Array.from({length:25},(_,i)=>row(i+1)),'Other=1;');
    s.rows.forEach(r=>s.failIds.add(r.id));execute(s);
    assert.equal(s.outputs.length,6);assert.match(s.outputs.at(-1),/errori: 25.*primi 5/);
});
test('A larger diagram updates only new links after the first run',()=>{
    const s=fixture(Array.from({length:400},(_,i)=>row(i+1)));execute(s);
    assert.equal(s.linkUpdates,400);assert.equal(s.reloads,1);
    s.rows.push(row(401));execute(s);assert.equal(s.linkUpdates,401);assert.equal(s.reloads,2);
    assert.match(s.outputs.at(-1),/Aggiornate: 1; gia' corrette: 400/);
});

const OT_ELEMENT=4, OT_PACKAGE=5, OT_CONNECTOR=7, OT_DIAGRAM=8;
test('Link group: the right-clicked relationship is the only one cleaned',()=>{
    const s=fixture([row(1),row(2),row(3)],'Other=1;');s.contextType=OT_CONNECTOR;s.contextObject={ConnectorID:2};
    s.selectedElements=[101];execute(s);
    assert.equal(s.rows[0].geometry,geometry);assertClean(s.rows[1]);assert.equal(s.rows[2].geometry,geometry);
    assert.equal(s.linkUpdates,1);assert.deepEqual(backups(s).map(b=>b[0]),[2]);
    assert.match(s.outputs.at(-1),/Ambito: relazione selezionata\. Aggiornate: 1/);
});
test('Element group: relationships touching any selected table, either end',()=>{
    const s=fixture([row(1,false,[10,20]),row(2,false,[30,10]),row(3,false,[30,40]),row(4,true,[10,40]),row(5,false,[50,60])],'Other=1;');
    s.contextType=OT_ELEMENT;s.contextObject={ElementID:50};s.selectedElements=[10,10,50];execute(s);
    assertClean(s.rows[0]);assertClean(s.rows[1]);assertClean(s.rows[4]);
    assert.equal(s.rows[2].geometry,geometry);assert.equal(s.rows[3].geometry,geometry);
    assert.match(s.outputs.at(-1),/Ambito: relazioni delle 2 tabelle selezionate\. Aggiornate: 3/);
});
test('Element group: the right-clicked table counts even without a diagram selection',()=>{
    const s=fixture([row(1,false,[10,20]),row(2,false,[30,40])],'Other=1;');
    s.contextType=OT_ELEMENT;s.contextObject={ElementID:20};s.selectionFail=true;execute(s);
    assertClean(s.rows[0]);assert.equal(s.rows[1].geometry,geometry);
    assert.match(s.outputs.at(-1),/Ambito: relazioni della tabella selezionata\. Aggiornate: 1/);
});
test('A partial scope with no visible relationships changes nothing',()=>{
    const s=fixture([row(1,false,[10,20])],'Other=1;');s.contextType=OT_ELEMENT;s.contextObject={ElementID:99};execute(s);
    assert.equal(s.linkUpdates,0);assert.equal(s.reloads,0);
    assert.match(s.outputs.at(-1),/Nessuna relazione visibile da pulire \(relazioni della tabella/);
});
test('A partial scope with diagram-wide label suppression stops without revealing other labels',()=>{
    const s=fixture();s.contextType=OT_CONNECTOR;s.contextObject={ConnectorID:1};execute(s);
    assert.equal(s.linkUpdates,0);assert.equal(s.diagramUpdates,0);assert.equal(s.reloads,0);
    assert.match(s.style,/SuppConnectorLabels=1/);assert.match(s.outputs.join('\n'),/intero diagramma/);
});
test('Diagram group from the Project Browser cleans a closed diagram without save or reload',()=>{
    const s=fixture([row(1)],'Other=1;');s.extra={9:{rows:[row(21),row(22)],style:'SuppConnectorLabels=1;'}};
    s.contextType=OT_DIAGRAM;s.contextObject={DiagramID:9,Name:'Chiuso'};execute(s);
    s.extra[9].rows.forEach(assertClean);assert.equal(s.rows[0].geometry,geometry);
    assert.match(s.extra[9].style,/SuppConnectorLabels=0/);assert.deepEqual(s.calls,['read:9']);
    assert.match(s.outputs.at(-1),/Ambito: tutto il diagramma\. Aggiornate: 2/);
});
test('Unknown or failing context falls back to the open diagram',()=>{
    const s=fixture();s.contextFail=true;execute(s);
    s.rows.forEach(assertClean);assert.match(s.outputs.at(-1),/Ambito: tutto il diagramma\. Aggiornate: 2/);
});
test('Package group cleans every diagram in the package and its sub-packages',()=>{
    const s=fixture([row(1),row(2)]);
    s.extra={9:{rows:[row(21)],style:''},11:{rows:[row(31),row(32,true)],style:'SuppConnectorLabels=1;'}};
    s.contextType=OT_PACKAGE;s.contextObject=eaPackage('Dominio',[[7,'Tabelle'],[9,'Ordini']],[eaPackage('Sotto',[[11,'Clienti']])]);
    execute(s);
    s.rows.forEach(assertClean);assertClean(s.extra[9].rows[0]);assertClean(s.extra[11].rows[0]);
    assert.equal(s.extra[11].rows[1].geometry,geometry);
    assert.deepEqual(s.calls,['save:7','read:7','reload:7','read:9','read:11']);
    assert.match(s.outputs.at(-1),/Ambito: pacchetto Dominio \(3 diagrammi\)\. Aggiornate: 4; gia' corrette: 0; errori: 0/);
});
test('Package group: one failing diagram does not stop the others',()=>{
    const s=fixture([row(1)],'');s.extra={9:{rows:[row(21)],style:''}};s.failDiagramIds=new Set([7]);
    s.contextType=OT_PACKAGE;s.contextObject=eaPackage('Dominio',[[7,'Tabelle'],[9,'Ordini']]);execute(s);
    assert.equal(s.rows[0].geometry,geometry);assertClean(s.extra[9].rows[0]);
    assert.match(s.outputs.join('\n'),/Tabelle: diagram unreadable/);assert.match(s.outputs.at(-1),/Aggiornate: 1; .*errori: 1/);
});
test('Empty package reports it without changes',()=>{
    const s=fixture();s.contextType=OT_PACKAGE;s.contextObject=eaPackage('Vuoto');execute(s);
    assert.equal(s.linkUpdates,0);assert.match(s.outputs.at(-1),/Nessun diagramma nel pacchetto Vuoto/);
});
// ---- Annulla pulizia ----
const pristine=s=>JSON.stringify([...s.rows,...Object.values(s.extra||{}).flatMap(d=>d.rows)].map(r=>[r.geometry,r.style]));
test('Undo restores labels, styles and the diagram-wide suppression exactly, then removes the backups',()=>{
    const s=fixture([row(1),row(2),row(3,true)]);s.rows[1].geometry='SX=1;LLB=HDN=1;';s.rows[1].style='Mode=3;';
    const before=pristine(s);const style=s.style;
    execute(s);assert.equal(backups(s).length,2);assert.match(s.style,/SuppConnectorLabels=0/);
    s.rows[0].geometry=s.rows[0].geometry.replace('SX=17','SX=40'); // the user moves a line after cleaning
    execute(s,true);
    assert.equal(s.rows[0].geometry,geometry.replace('SX=17','SX=40'));assert.equal(s.rows[0].style,'Mode=3;Color=16;HideLabels=1;');
    assert.equal(s.rows[1].geometry,'SX=1;LLB=HDN=1;');assert.equal(s.rows[1].style,'Mode=3;');
    assert.equal(s.style,style);assert.equal(backups(s).length,0);assert.equal(s.reloads,2);
    assert.match(s.outputs.at(-1),/Ambito: tutto il diagramma\. Ripristinate: 2; senza pulizia da annullare: 1; errori: 0/);
    s.rows[0].geometry=geometry;assert.equal(pristine(s),before);
});
test('A second cleaning keeps the backup from before the first one',()=>{
    const s=fixture([row(1)],'');execute(s);
    s.rows[0].geometry=s.rows[0].geometry.replace('LLT=HDN=1','LLT=HDN=0');execute(s); // a label shown again by hand
    assert.equal(backups(s).length,1);execute(s,true);assert.equal(s.rows[0].geometry,geometry);
});
test('Undo without a previous cleaning changes nothing',()=>{
    const s=fixture();execute(s,true);
    assert.equal(s.linkUpdates,0);assert.equal(s.diagramUpdates,0);assert.equal(s.reloads,0);
    assert.match(s.outputs.at(-1),/Ripristinate: 0; senza pulizia da annullare: 2/);
});
test('Undo of one relationship leaves the others cleaned and the other diagrams untouched',()=>{
    const s=fixture([row(1),row(2)],'');s.extra={9:{rows:[row(21)],style:''}};
    s.contextType=OT_PACKAGE;s.contextObject=eaPackage('Dominio',[[7,'Tabelle'],[9,'Ordini']]);execute(s);
    assert.equal(backups(s,9).length,1);
    s.contextType=OT_CONNECTOR;s.contextObject={ConnectorID:2};execute(s,true);
    assertClean(s.rows[0]);assert.equal(s.rows[1].geometry,geometry);assertClean(s.extra[9].rows[0]);
    assert.deepEqual(backups(s).map(b=>b[0]),[1]);assert.equal(backups(s,9).length,1);
    assert.match(s.outputs.at(-1),/Ambito: relazione selezionata\. Ripristinate: 1/);
});
test('The same connector in two diagrams keeps one backup per diagram',()=>{
    const s=fixture([row(1)],'');s.extra={9:{rows:[{...row(1)}],style:''}};
    s.contextType=OT_PACKAGE;s.contextObject=eaPackage('Dominio',[[7,'Tabelle'],[9,'Ordini']]);execute(s);
    assert.equal(backups(s).length,1);assert.equal(backups(s,9).length,1);
    s.contextType=OT_DIAGRAM;s.contextObject={DiagramID:9,Name:'Ordini'};execute(s,true);
    assertClean(s.rows[0]);assert.equal(s.extra[9].rows[0].geometry,geometry);assert.equal(backups(s,9).length,0);
});
test('Package undo restores every diagram in the package and its sub-packages',()=>{
    const s=fixture([row(1)]);s.extra={11:{rows:[row(31)],style:'SuppConnectorLabels=1;'}};
    s.contextType=OT_PACKAGE;s.contextObject=eaPackage('Dominio',[[7,'Tabelle']],[eaPackage('Sotto',[[11,'Clienti']])]);
    const before=pristine(s);execute(s);execute(s,true);
    assert.equal(pristine(s),before);assert.match(s.style,/SuppConnectorLabels=1/);assert.match(s.extra[11].style,/SuppConnectorLabels=1/);
    assert.match(s.outputs.at(-1),/Ambito: pacchetto Dominio \(2 diagrammi\)\. Ripristinate: 2/);
});
test('Partial undo of a diagram that hid every label keeps the diagram setting and says how to restore it',()=>{
    const s=fixture();execute(s);
    s.contextType=OT_CONNECTOR;s.contextObject={ConnectorID:1};execute(s,true);
    assert.equal(s.rows[0].geometry,geometry);assert.match(s.style,/SuppConnectorLabels=0/);
    assert.match(s.outputs.join('\n'),/Annulla pulizia diagramma/);
});
test('A relationship whose backup cannot be saved is not cleaned',()=>{
    const s=fixture([row(1),row(2)],'');s.failTags=true;execute(s);
    assert.equal(s.linkUpdates,0);assert.equal(s.rows[0].geometry,geometry);
    assert.match(s.outputs.at(-1),/Aggiornate: 0;.*errori: 2/);
});
test('Without any backup the diagram-wide suppression is not lifted',()=>{
    const s=fixture();s.failTags=true;execute(s);
    assert.equal(s.diagramUpdates,0);assert.match(s.style,/SuppConnectorLabels=1/);assert.equal(s.reloads,0);
    assert.match(s.outputs.join('\n'),/impossibile salvare le etichette originali/);
});
test('Already clean relationships under a diagram-wide suppression still record it for undo',()=>{
    const s=fixture([row(1)],'');execute(s);
    s.tags={};s.style='SuppConnectorLabels=1;';execute(s); // labels clean, then hidden in bulk by hand
    assert.match(s.style,/SuppConnectorLabels=0/);assert.equal(backups(s).length,1);
    execute(s,true);assert.match(s.style,/SuppConnectorLabels=1/);assertClean(s.rows[0]);
});
test('A failed restore keeps the backup for a later attempt',()=>{
    const s=fixture([row(1),row(2)],'');execute(s);s.failIds.add(1);execute(s,true);
    assertClean(s.rows[0]);assert.equal(s.rows[1].geometry,geometry);assert.deepEqual(backups(s).map(b=>b[0]),[1]);
    s.failIds.clear();execute(s,true);assert.equal(s.rows[0].geometry,geometry);assert.equal(backups(s).length,0);
});
// ---- Languages ----
test('English variant writes the summary and guidance in English',()=>{
    const s=fixture();execute(s,false,'en');s.rows.forEach(assertClean);
    assert.match(s.outputs.at(-1),/^\[Cardinality Cleaner [\d.]+\] Scope: whole diagram\. Updated: 2; already clean: 0; errors: 0\.$/);
    execute(s,true,'en');assert.match(s.outputs.at(-1),/Scope: whole diagram\. Restored: 2; nothing to undo: 0; errors: 0\./);
    const n=fixture();n.noDiagram=true;execute(n,false,'en');assert.match(n.outputs[0],/Open a diagram/);
    const p=fixture();p.contextType=OT_ELEMENT;p.contextObject={ElementID:101};p.selectedElements=[101,102];p.style='';
    execute(p,false,'en');assert.match(p.outputs.at(-1),/Scope: relationships of the 2 selected tables\. Updated: 2/);
});
test('Every message exists in both languages with the same placeholders',()=>{
    const block=lang=>{const m=new RegExp(lang+': \\{([\\s\\S]*?)\\n        \\}').exec(source);
        return Object.fromEntries([...m[1].matchAll(/(\w+): ((?:"[^"]*"\s*\+?\s*)+)/g)].map(([,k,v])=>[k,(v.match(/\{\d\}/g)||[]).sort().join()]));};
    const it=block('it'),en=block('en');
    assert.ok(Object.keys(it).length>20);assert.deepEqual(en,it);
    const used=[...source.matchAll(/\bmsg\(([^,)]*)/g)].flatMap(([,arg])=>[...arg.matchAll(/"(\w+)"/g)].map(m=>m[1]));
    assert.ok(used.length>25);for(const key of used) assert.ok(key in it,key);
});
test('Script source stays within JScript (ES3) syntax',()=>{
    for(const [pattern,name] of [[/\b(let|const|class)\s/,'let/const/class'],[/=>/,'arrow function'],[/`/,'template literal'],
        [/\.(at|includes|startsWith|endsWith|forEach|map|filter|find|some|every|reduce|trim)\(/,'ES5+ method'],
        [/,\s*[\]}]/,'trailing comma'],[/\bJSON\b|Object\.(keys|create|freeze|defineProperty)/,'ES5 built-in'],
        [/\b(package|interface|private|public|static|enum|export|import|extends|super|implements|protected|yield|let)\b(?=\s*[,);=.])/,'reserved word as identifier']])
        assert.doesNotMatch(source,pattern,name);
});
