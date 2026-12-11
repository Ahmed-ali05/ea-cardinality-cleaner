const fs = require('fs');
// Draws the README illustrations (SVG). They are drawings, not EA screenshots.
// Usage: npm run images
const path = require('path');
const out = process.argv[2] || path.join(__dirname, '..', 'docs', 'images');
const FONT = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Inter, Arial, sans-serif";
const MONO = "Consolas, 'SF Mono', Menlo, 'JetBrains Mono', monospace";
const C = { ink:'#0f172a', slate:'#475569', muted:'#94a3b8', line:'#64748b', border:'#e2e8f0', bg:'#f8fafc',
  teal:'#0d9488', tealD:'#0f766e', tealL:'#ccfbf1', rose:'#e11d48', roseL:'#ffe4e6', head:'#1e293b' };
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const svg = (w,h,body,title) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" font-family="${FONT}">\n<title>${esc(title)}</title>\n${body}\n</svg>\n`;
const t = (x,y,s,o={}) => `<text x="${x}" y="${y}"${o.a?` text-anchor="${o.a}"`:''} font-size="${o.s||14}"${o.w?` font-weight="${o.w}"`:''} fill="${o.f||C.ink}"${o.m?` font-family="${MONO}"`:''}${o.op?` opacity="${o.op}"`:''}${o.ex||''}>${esc(s)}</text>`;
const r = (x,y,w,h,o={}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx??0}" fill="${o.f||'none'}"${o.s?` stroke="${o.s}" stroke-width="${o.sw||1}"`:''}${o.d?` stroke-dasharray="${o.d}"`:''}${o.op?` opacity="${o.op}"`:''}/>`;
const l = (x1,y1,x2,y2,o={}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.s||C.line}" stroke-width="${o.sw||1.6}"${o.d?` stroke-dasharray="${o.d}"`:''}${o.op?` opacity="${o.op}"`:''} stroke-linecap="round"/>`;
const g = (x,y,b) => `<g transform="translate(${x} ${y})">${b}</g>`;
const shadow = `<defs><filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.10"/></filter></defs>`;

// ---------- table ----------
function table(x,y,w,name,rows,o={}) {
  const h = 30 + rows.length*22 + 8;
  let b = `<g filter="url(#sh)">${r(x,y,w,h,{rx:7,f:'#fff',s:o.sel?C.teal:'#cbd5e1',sw:o.sel?2.5:1})}</g>`;
  b += `<path d="M${x} ${y+7} a7 7 0 0 1 7 -7 h${w-14} a7 7 0 0 1 7 7 v23 h-${w} z" fill="${o.headF||C.head}"/>`;
  b += t(x+12,y+20,name,{s:14,w:600,f:'#fff'});
  rows.forEach((row,i)=>{
    const yy = y+30+18+i*22;
    if (row[0]) b += r(x+10,yy-12,24,15,{rx:3,f:row[0]=='PK'?'#fef3c7':'#e0e7ff'}) + t(x+22,yy-1,row[0],{s:9.5,w:700,a:'middle',f:row[0]=='PK'?'#92400e':'#3730a3'});
    b += t(x+40,yy,row[1],{s:13,f:C.slate});
  });
  return b;
}

// ---------- ER diagram (560 x 380 local) ----------
const TABLES = {
  it: [['Cliente',[['PK','id_cliente'],['','nome'],['','email']]],['Ordine',[['PK','id_ordine'],['','data'],['FK','id_cliente']]],
       ['Prodotto',[['PK','id_prodotto'],['','nome'],['','prezzo']]],['Riga_ordine',[['PK','id_riga'],['FK','id_ordine'],['FK','id_prodotto']]]],
  en: [['Customer',[['PK','customer_id'],['','name'],['','email']]],['Order',[['PK','order_id'],['','date'],['FK','customer_id']]],
       ['Product',[['PK','product_id'],['','name'],['','price']]],['Order_line',[['PK','line_id'],['FK','order_id'],['FK','product_id']]]],
};
const NOISE = {
  it: { c1:['+PK_Cliente','+FK_Ordine','FK_Ordine_Cliente'], c2:['+PK_Ordine','+FK_Riga','FK_Riga_Ordine'], c3:['+PK_Prodotto','+FK_Riga','FK_Riga_Prodotto'] },
  en: { c1:['+PK_Customer','+FK_Order','FK_Order_Customer'], c2:['+PK_Order','+FK_Line','FK_Line_Order'], c3:['+PK_Product','+FK_Line','FK_Line_Product'] },
};
// mode: 'before' | 'after' | { st: {c1,c2,c3: 'dirty'|'clean'}, sel: [table indexes], hl: 'c1', tealLines: bool }
function er(mode, lang) {
  const T = TABLES[lang], N = NOISE[lang];
  const o = typeof mode == 'string' ? { st: { c1:mode=='before'?'dirty':'clean', c2:mode=='before'?'dirty':'clean', c3:mode=='before'?'dirty':'clean' } } : mode;
  const dirty = k => o.st[k] == 'dirty';
  const card = (k,x,y,s,a) => dirty(k) ? t(x,y,s,{s:13,a,f:C.ink}) : t(x,y,s,{s:15,w:700,a,f:C.tealD});
  const noise = (k,x,y,s,a) => dirty(k) ? t(x,y,s,{s:12,a,f:C.rose}) : '';
  const ls = k => o.hl == k ? {s:C.teal,sw:4} : (o.tealLines && !dirty(k)) ? {s:C.teal,sw:2.2} : {};
  const handle = (x,y) => r(x-4,y-4,8,8,{f:'#fff',s:C.teal,sw:2});
  let b = '';
  b += l(170,82,350,82,ls('c1')) + l(425,134,425,262,ls('c2')) + l(170,314,350,314,ls('c3'));
  if (o.hl == 'c1') b += handle(170,82) + handle(260,82) + handle(350,82);
  // c1 horizontal y=82
  b += noise('c1',176,74,N.c1[0]) + noise('c1',344,74,N.c1[1],'end') + noise('c1',260,58,N.c1[2],'middle') + noise('c1',260,116,'«FK»','middle');
  b += card('c1',178,100,'1') + card('c1',342,100,'0..*','end');
  // c2 vertical x=425
  b += noise('c2',432,150,N.c2[0]) + noise('c2',432,252,N.c2[1]) + noise('c2',432,202,N.c2[2]) + noise('c2',418,202,'«FK»','end');
  b += card('c2',417,152,'1','end') + card('c2',417,254,'1..*','end');
  // c3 horizontal y=314
  b += noise('c3',176,306,N.c3[0]) + noise('c3',344,306,N.c3[1],'end') + noise('c3',260,290,N.c3[2],'middle') + noise('c3',260,348,'«FK»','middle');
  b += card('c3',178,332,'1') + card('c3',342,332,'0..*','end');
  const pos = [[20,30],[350,30],[20,262],[350,262]];
  pos.forEach(([x,y],i) => { const sel = o.sel && o.sel.includes(i); if (sel) b += r(x-6,y-6,162,116,{rx:10,s:C.teal,sw:2,d:'6 4'}); b += table(x,y,150,...T[i],{sel}); });
  return b;
}

// ---------- one illustration per command: where to right-click -> result ----------
function scope(kind) {
  const W=1240, H=520;
  const D = {
    diagram: { title:'Clic destro sullo sfondo', sub:'in uno spazio vuoto, lontano da tabelle e linee', where:'lo sfondo del diagramma', cmd:'Pulisci diagramma', res:'tutte le relazioni del diagramma',
      before:{st:{c1:'dirty',c2:'dirty',c3:'dirty'}}, after:{st:{c1:'clean',c2:'clean',c3:'clean'},tealLines:true}, cur:[245,205], ripple:true, n:[3,0] },
    link: { title:'Clic destro sulla relazione', sub:'la linea che vuoi pulire', where:'una relazione', cmd:'Pulisci relazione', res:'solo quella relazione',
      before:{st:{c1:'dirty',c2:'dirty',c3:'dirty'},hl:'c1'}, after:{st:{c1:'clean',c2:'dirty',c3:'dirty'},tealLines:true}, cur:[300,86], n:[1,2] },
    tables: { title:'Seleziona le tabelle, poi clic destro', sub:'Ctrl+clic o riquadro, poi clic destro su una di esse', where:'una delle tabelle selezionate', cmd:'Pulisci relazioni tabelle', res:'le relazioni di Cliente e Ordine',
      before:{st:{c1:'dirty',c2:'dirty',c3:'dirty'},sel:[0,1]}, after:{st:{c1:'clean',c2:'clean',c3:'dirty'},tealLines:true}, cur:[440,95], n:[2,1] },
    undo: { title:'Clic destro dove avevi pulito', sub:'lo stesso punto: sfondo, relazione, tabelle o pacchetto', where:'lo sfondo del diagramma', cmd:'Annulla pulizia diagramma',
      res:'tornano le etichette di prima', resHead:'le etichette tornano com\u2019erano prima della pulizia',
      before:{st:{c1:'clean',c2:'clean',c3:'clean'},tealLines:true}, after:{st:{c1:'dirty',c2:'dirty',c3:'dirty'}}, cur:[245,205], ripple:true,
      legend:'Ripristinate: 3 relazioni' },
  }[kind];
  let b = shadow + r(0,0,W,H,{rx:18,f:C.bg});
  const head = (x,n,title,sub) => stepNum(x+40,56,n) + t(x+66,54,title,{s:17,w:700}) + t(x+66,75,sub,{s:13.5,f:C.slate}) + l(x+24,96,x+566,96,{s:C.border,sw:1});
  const panel = x => r(x,20,590,480,{rx:14,f:'#fff',s:C.border});
  b += panel(20) + panel(630);
  b += `<circle cx="620" cy="270" r="22" fill="${C.teal}" filter="url(#sh)"/><path d="M610 270h18m-7-7 7 7-7 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const pill = (x,y,w,txt) => r(x,y,w,34,{rx:8,f:C.tealL}) + t(x+16,y+22,txt,{s:13.5,w:700,f:C.tealD});
  const legend = (x,y,clean,kept) => `<circle cx="${x+8}" cy="${y+12}" r="6" fill="${C.teal}"/>` + t(x+22,y+17,`Pulite: ${clean}`,{s:13.5,w:600}) +
    `<circle cx="${x+128}" cy="${y+12}" r="6" fill="${C.rose}"/>` + t(x+142,y+17,`Non toccate: ${kept}`,{s:13.5,w:600});
  if (kind == 'package') {
    b += head(20,'1','Clic destro sul pacchetto','nel Project Browser');
    const x = 70, y = 130;
    const folder = (fx,fy,name,bold) => `<path d="M${fx} ${fy+4} a4 4 0 0 1 4 -4 h9 l4 4 h13 a4 4 0 0 1 4 4 v15 a4 4 0 0 1 -4 4 h-26 a4 4 0 0 1 -4 -4 z" fill="#fbbf24"/>${t(fx+44,fy+18,name,{s:16,w:bold?700:400,f:C.ink})}`;
    const diag = (dx,dy,name) => `${r(dx,dy,26,22,{rx:4,f:'#fff',s:C.line,sw:1.4})}${r(dx+4,dy+4,8,5,{f:C.line})}${r(dx+14,dy+13,8,5,{f:C.line})}${t(dx+40,dy+17,name,{s:15,f:C.ink})}`;
    const br = (x1,y1,x2,y2) => l(x1,y1,x1,y2,{s:'#cbd5e1',sw:1.4}) + l(x1,y2,x2,y2,{s:'#cbd5e1',sw:1.4});
    b += r(x-14,y-10,470,300,{rx:10,f:C.bg});
    b += folder(x,y,'Modello',false);
    b += br(x+16,y+28,x+40,y+58) + r(x+34,y+42,300,36,{rx:7,f:C.tealL,s:C.teal,sw:1.5}) + folder(x+44,y+48,'Ordini',true) + cursor(x+170,y+64);
    b += br(x+60,y+76,x+84,y+108) + diag(x+88,y+97,'Schema logico');
    b += br(x+60,y+108,x+84,y+148) + diag(x+88,y+137,'Schema fisico');
    b += br(x+60,y+148,x+84,y+188) + folder(x+88,y+176,'Archivio',false);
    b += br(x+104,y+204,x+128,y+234) + diag(x+132,y+223,'Versione 1');
    b += pill(44,452,('Specialize › Scripts › Pulisci pacchetto').length*7.8+32,'Specialize › Scripts › Pulisci pacchetto');
    b += head(630,'2','Risultato','ogni diagramma del pacchetto e dei sotto-pacchetti');
    const thumbs = [['Schema logico',650,118],['Schema fisico',940,118],['Archivio / Versione 1',795,276]];
    thumbs.forEach(([name,tx,ty]) => {
      b += r(tx,ty,270,148,{rx:10,f:C.bg,s:C.border}) + g(tx+15,ty+12,`<g transform="scale(0.72)">${mini({links:['clean','clean','clean']})}</g>`);
      b += `<circle cx="${tx+246}" cy="${ty+24}" r="11" fill="${C.teal}"/><path d="M${tx+240.5} ${ty+24}l3.5 3.5 6-7" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += t(tx+135,ty+140,name,{s:13,w:600,a:'middle',f:C.slate});
    });
    b += legend(654,460,'3 diagrammi','0').replace('Pulite: 3 diagrammi','Diagrammi puliti: 3').replace(/<circle cx="782"[^>]*\/>.*$/,'');
    return svg(W,H,b,'Pulisci pacchetto: clic destro su un pacchetto, vengono puliti tutti i suoi diagrammi');
  }
  b += head(20,'1',D.title,D.sub);
  b += g(52,104,`<g transform="scale(0.92)">${er(D.before,'it')}</g>`);
  const [cx,cy] = [52+D.cur[0]*0.92, 104+D.cur[1]*0.92];
  if (D.ripple) b += `<circle cx="${cx}" cy="${cy}" r="18" fill="${C.teal}" opacity="0.15"/><circle cx="${cx}" cy="${cy}" r="9" fill="${C.teal}" opacity="0.3"/>`;
  b += cursor(cx,cy);
  b += pill(44,452,('Specialize › Scripts › '+D.cmd).length*7.8+32,'Specialize › Scripts › '+D.cmd);
  b += head(630,'2','Risultato',D.resHead || 'pulisce '+D.res);
  b += g(662,104,`<g transform="scale(0.92)">${er(D.after,'it')}</g>`);
  if (D.legend) b += `<circle cx="662" cy="472" r="6" fill="${C.rose}"/>` + t(676,477,D.legend,{s:13.5,w:600});
  else b += legend(654,460,D.n[0],D.n[1]);
  return svg(W,H,b,D.legend ? `${D.cmd}: clic destro su ${D.where}; ${D.res}` : `${D.cmd}: clic destro su ${D.where}; pulisce ${D.res}`);
}

// ---------- before / after ----------
function beforeAfter(lang) {
  const L = lang=='it'
    ? { pre:'PRIMA', post:'DOPO', preT:'Nomi, ruoli e stereotipi ovunque', postT:'Restano solo le cardinalità', title:'Prima e dopo la pulizia di un diagramma ER' }
    : { pre:'BEFORE', post:'AFTER', preT:'Names, roles and stereotypes everywhere', postT:'Only the cardinalities remain', title:'An ER diagram before and after cleaning' };
  const W=1240, H=520;
  let b = shadow + r(0,0,W,H,{rx:18,f:C.bg});
  const panel = (x, mode) => {
    const pre = mode=='before';
    let p = r(x,20,570,480,{rx:14,f:'#fff',s:C.border});
    const pill = pre ? L.pre : L.post, pw = pill.length*9+28;
    p += r(x+24,42,pw,26,{rx:13,f:pre?C.roseL:C.tealL}) + t(x+24+pw/2,60,pill,{s:12,w:700,a:'middle',f:pre?'#be123c':C.tealD,ex:' letter-spacing="1"'});
    p += t(x+24+pw+14,61,pre?L.preT:L.postT,{s:16,w:600,f:C.ink});
    p += l(x+24,84,x+546,84,{s:C.border,sw:1});
    p += g(x+5,100,er(mode,lang));
    return p;
  };
  b += panel(20,'before') + panel(650,'after');
  b += `<circle cx="620" cy="270" r="26" fill="${C.teal}" filter="url(#sh)"/><path d="M609 270h20m-8-8 8 8-8 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return svg(W,H,b,L.title);
}

// ---------- banner ----------
function banner(lang) {
  const L = lang=='it'
    ? { kicker:'SCRIPT PER ENTERPRISE ARCHITECT', sub1:'Diagrammi ER leggibili in un clic.', sub2:'Via nomi, ruoli e stereotipi: restano le cardinalità.', chips:['4 comandi + annulla','Installazione con un file','Gratis · MIT'], title:'EA Cardinality Cleaner: diagrammi ER leggibili in un clic', a:'Cliente', b:'Ordine', n:['FK_Ordine_Cliente','+PK_Cliente','«FK»','+FK_Ordine'] }
    : { kicker:'SCRIPT FOR ENTERPRISE ARCHITECT', sub1:'Readable ER diagrams in one click.', sub2:'Names, roles and stereotypes go: cardinalities stay.', chips:['4 commands + undo','One-file install','Free · MIT'], title:'EA Cardinality Cleaner: readable ER diagrams in one click', a:'Customer', b:'Order', n:['FK_Order_Customer','+PK_Customer','«FK»','+FK_Order'] };
  const W=1240,H=320;
  let b = `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#134e4a"/></linearGradient>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#ffffff" opacity="0.07"/></pattern></defs>`;
  b += r(0,0,W,H,{rx:18,f:'url(#bg)'}) + `<rect width="${W}" height="${H}" rx="18" fill="url(#dots)"/>`;
  b += t(64,88,L.kicker,{s:13,w:700,f:'#5eead4',ex:' letter-spacing="2"'});
  b += t(62,144,'EA Cardinality Cleaner',{s:50,w:800,f:'#fff'});
  b += t(64,188,L.sub1,{s:22,w:600,f:'#e2e8f0'});
  b += t(64,218,L.sub2,{s:18,f:'#94a3b8'});
  let cx = 64;
  L.chips.forEach(c=>{ const w = c.length*7.6+30; b += r(cx,246,w,30,{rx:15,f:'#ffffff',op:0.08}) + r(cx,246,w,30,{rx:15,s:'#5eead4',sw:1,op:0.5}) + t(cx+w/2,266,c,{s:13,w:600,a:'middle',f:'#ccfbf1'}); cx += w+10; });
  // graphic
  const tb = (x,y,name) => `<g>${r(x,y,140,96,{rx:8,f:'#fff'})}<path d="M${x} ${y+8} a8 8 0 0 1 8 -8 h124 a8 8 0 0 1 8 8 v22 h-140 z" fill="${C.teal}"/>${t(x+14,y+20,name,{s:14,w:700,f:'#fff'})}${r(x+14,y+44,90,7,{rx:3.5,f:'#e2e8f0'})}${r(x+14,y+60,70,7,{rx:3.5,f:'#e2e8f0'})}${r(x+14,y+76,100,7,{rx:3.5,f:'#e2e8f0'})}</g>`;
  b += l(950,230,1040,230,{s:'#5eead4',sw:2.5});
  b += tb(810,182,L.a) + tb(1040,182,L.b);
  b += t(958,220,'1',{s:20,w:800,f:'#5eead4'}) + t(1032,220,'0..*',{s:20,w:800,a:'end',f:'#5eead4'});
  // flying-away noise labels
  const fly = [[880,92,L.n[0],0.55,-6],[1060,70,L.n[1],0.4,5],[1000,130,L.n[2],0.5,-3],[1110,118,L.n[3],0.3,4]];
  fly.forEach(([x,y,s,op,rot])=>{ b += `<g transform="rotate(${rot} ${x} ${y})" opacity="${op}">${t(x,y,s,{s:15,f:'#fda4af',a:'middle'})}${l(x-s.length*4.2,y-5,x+s.length*4.2,y-5,{s:'#fda4af',sw:1.5})}</g>`; });
  return svg(W,H,b,L.title);
}

// ---------- mini diagram for small illustrations ----------
function miniTable(x,y,o={}) {
  let b = '';
  if (o.sel) b += r(x-4,y-4,78,58,{rx:8,s:C.teal,sw:2,d:'4 3'});
  b += r(x,y,70,50,{rx:6,f:'#fff',s:o.sel?C.teal:'#cbd5e1',sw:o.sel?2:1});
  b += `<path d="M${x} ${y+6} a6 6 0 0 1 6 -6 h58 a6 6 0 0 1 6 6 v9 h-70 z" fill="${o.sel?C.teal:C.head}"/>`;
  b += r(x+8,y+23,40,5,{rx:2.5,f:'#e2e8f0'}) + r(x+8,y+35,50,5,{rx:2.5,f:'#e2e8f0'});
  return b;
}
// three tables: A(0,0) B(170,0) C(85,90) in 240x140
function mini(o) {
  // o.links: array of 3 styles: 'clean' | 'dirty' | 'hl'
  const st = s => s=='hl' ? {s:C.teal,sw:3} : s=='clean' ? {s:C.teal,sw:1.8} : {s:'#cbd5e1',sw:1.6};
  const noise = (x,y,show) => show ? r(x,y,34,5,{rx:2.5,f:'#fecdd3'}) : '';
  const card = (x,y,s,a,on) => t(x,y,s,{s:11,w:700,a,f:on?C.tealD:C.muted});
  let b = '';
  const [s1,s2,s3] = o.links;
  b += l(70,25,170,25,st(s1)) + l(35,50,35,115,st(s2)) + l(35,115,85,115,st(s2)) + l(205,50,205,115,st(s3)) + l(205,115,155,115,st(s3));
  b += noise(103,12,s1=='dirty') + noise(42,72,s2=='dirty') + noise(168,72,s3=='dirty');
  b += card(76,40,'1','start',s1!='dirty') + card(165,40,'0..*','end',s1!='dirty');
  b += card(41,68,'1','start',s2!='dirty') + card(80,110,'0..*','end',s2!='dirty');
  b += card(199,68,'1','end',s3!='dirty') + card(160,110,'1..*','start',s3!='dirty');
  b += miniTable(0,0,{sel:o.sel&&o.sel.includes(0)}) + miniTable(170,0,{sel:o.sel&&o.sel.includes(1)}) + miniTable(85,90,{sel:o.sel&&o.sel.includes(2)});
  return b;
}
const cursor = (x,y) => `<path d="M${x} ${y} l0 20 l5 -5 l4 9 l3 -1.5 l-4 -9 l7 0 z" fill="#0f172a" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/>`;
const stepNum = (x,y,n) => `<circle cx="${x}" cy="${y}" r="15" fill="${C.teal}"/>${t(x,y+5.5,n,{s:15,w:700,a:'middle',f:'#fff'})}`;

// ---------- how to use ----------
function howTo() {
  const W=1240,H=430;
  let b = shadow + r(0,0,W,H,{rx:18,f:C.bg});
  const cards = [
    ['Clic destro','sullo sfondo del diagramma'],
    ['Specialize › Scripts','scegli Pulisci diagramma'],
    ['Fatto','restano solo le cardinalità'],
  ];
  cards.forEach(([h,s],i)=>{
    const x = 20+i*407;
    b += r(x,20,386,390,{rx:14,f:'#fff',s:C.border});
    b += stepNum(x+40,58,String(i+1)) + t(x+66,56,h,{s:18,w:700}) + t(x+66,78,s,{s:14,f:C.slate});
    b += l(x+24,100,x+362,100,{s:C.border,sw:1});
  });
  // card 1: diagram + cursor + ripple
  b += g(20+73,140,mini({links:['dirty','dirty','dirty']}));
  b += r(20+30,120,326,180,{rx:10,s:'#e2e8f0',sw:1,d:'5 4'});
  b += `<circle cx="${20+270}" cy="262" r="16" fill="${C.teal}" opacity="0.15"/><circle cx="${20+270}" cy="262" r="8" fill="${C.teal}" opacity="0.3"/>` + cursor(20+270,262);
  b += r(20+52,326,282,46,{rx:8,f:C.bg}) + t(20+193,346,'Non su una tabella:',{s:13,a:'middle',f:C.slate}) + t(20+193,363,'sullo spazio vuoto del diagramma',{s:13,a:'middle',w:600,f:C.ink});
  // card 2: cascading menu
  const menu = (x,y,w,items,hl) => {
    let m = `<g filter="url(#sh)">${r(x,y,w,items.length*28+8,{rx:6,f:'#fff',s:'#cbd5e1'})}</g>`;
    for (let k=0;k<items.length;k++){ const it=items[k]; const yy=y+4+k*28; if(k===hl) m += r(x+4,yy,w-8,28,{rx:4,f:C.teal}); if (it.startsWith('~')) { m += r(x+14,yy+11,it.length*8,6,{rx:3,f:'#e2e8f0'}); continue; } m += t(x+14,yy+19,it.replace(' ›',''),{s:13,w:k===hl?600:400,f:k===hl?'#fff':(it.startsWith('—')?C.muted:C.ink)}); if(it.endsWith('›')) m += t(x+w-14,yy+19,'›',{s:15,a:'end',f:k===hl?'#fff':C.muted}); }
    return m;
  };
  const x2 = 427;
  b += menu(x2+24,124,130,['~~~~~~~~','~~~~~~','~~~~~~~~~~','Specialize ›','~~~~~~~'],3);
  b += menu(x2+140,124+3*28,100,['Scripts ›','~~~~~~'],0);
  b += menu(x2+228,124+3*28,148,['Pulisci diagramma','~~~~~~~~~'],0);
  b += cursor(x2+330,124+3*28+22);
  b += r(x2+30,326,326,46,{rx:8,f:C.bg}) + t(x2+193,346,'Su una relazione, una tabella o un',{s:13,a:'middle',f:C.slate}) + t(x2+193,363,'pacchetto trovi il comando adatto',{s:13,a:'middle',w:600,f:C.ink});
  // card 3: clean mini + output
  const x3 = 834;
  b += g(x3+73,122,mini({links:['clean','clean','clean']}));
  b += r(x3+24,280,338,112,{rx:8,f:'#0f172a'});
  b += t(x3+40,302,'Script Output',{s:11,w:700,f:'#5eead4',ex:' letter-spacing="1"'});
  b += t(x3+40,326,'[Cardinality Cleaner 0.5.0]',{s:12.5,m:1,f:'#cbd5e1'});
  b += t(x3+40,346,'Ambito: tutto il diagramma.',{s:12.5,m:1,f:'#e2e8f0'});
  b += t(x3+40,366,'Aggiornate: 3; gia\' corrette: 0;',{s:12.5,m:1,f:'#e2e8f0'});
  b += t(x3+40,384,'errori: 0.',{s:12.5,m:1,f:'#e2e8f0'});
  return svg(W,H,b,'Come si usa: clic destro sullo sfondo del diagramma, Specialize, Scripts, Pulisci diagramma');
}

// ---------- four commands ----------
function commands() {
  const W=1260,H=380;
  let b = shadow + r(0,0,W,H,{rx:18,f:C.bg});
  const items = [
    ['sfondo del diagramma','Pulisci diagramma','tutte le relazioni del diagramma'],
    ['una relazione','Pulisci relazione','solo quella relazione'],
    ['tabelle selezionate','Pulisci relazioni tabelle','le relazioni di quelle tabelle'],
    ['un pacchetto','Pulisci pacchetto','tutti i diagrammi al suo interno'],
  ];
  items.forEach(([where,cmd,what],i)=>{
    const x = 20+i*310;
    b += r(x,20,290,340,{rx:14,f:'#fff',s:C.border});
    b += r(x+16,36,258,170,{rx:10,f:C.bg});
    b += t(x+24,236,'CLIC DESTRO SU',{s:11,w:700,f:C.muted,ex:' letter-spacing="1"'});
    b += t(x+24,258,where,{s:16,w:600,f:C.ink});
    b += r(x+24,276,242,32,{rx:7,f:C.tealL}) + t(x+38,297,cmd,{s:14,w:700,f:C.tealD});
    b += t(x+24,336,'Pulisce '+what,{s:13,f:C.slate});
  });
  b += g(20+25,56,mini({links:['clean','clean','clean']}));
  b += g(330+25,56,mini({links:['hl','dirty','dirty']})) + cursor(330+25+125,56+25);
  b += g(640+25,56,mini({links:['clean','clean','dirty'],sel:[0,2]})) + cursor(640+25+125,56+112);
  // package tree
  const x = 950+40, y = 64;
  const folder = (fx,fy,name,bold) => `<path d="M${fx} ${fy+3} a3 3 0 0 1 3 -3 h7 l3 3 h10 a3 3 0 0 1 3 3 v12 a3 3 0 0 1 -3 3 h-20 a3 3 0 0 1 -3 -3 z" fill="#fbbf24"/>${t(fx+34,fy+15,name,{s:14,w:bold?700:400,f:C.ink})}`;
  const diag = (dx,dy,name) => `${r(dx,dy,20,18,{rx:3,f:'#fff',s:C.line,sw:1.2})}${r(dx+3,dy+3,6,4,{f:C.line})}${r(dx+11,dy+10,6,4,{f:C.line})}${t(dx+30,dy+14,name,{s:13,f:C.ink})}<circle cx="${dx+170}" cy="${dy+9}" r="9" fill="${C.teal}"/><path d="M${dx+165.5} ${dy+9}l3 3 5-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += r(x-10,y-8,220,34,{rx:6,f:C.tealL});
  b += folder(x,y,'Ordini',true) + cursor(x+90,y+12);
  b += l(x+12,y+24,x+12,y+74,{s:'#cbd5e1',sw:1.2});
  b += l(x+12,y+42,x+28,y+42,{s:'#cbd5e1',sw:1.2}) + diag(x+32,y+33,'Schema logico');
  b += l(x+12,y+74,x+28,y+74,{s:'#cbd5e1',sw:1.2}) + folder(x+32,y+63,'Archivio',false);
  b += l(x+44,y+87,x+44,y+120,{s:'#cbd5e1',sw:1.2}) + l(x+44,y+120,x+58,y+120,{s:'#cbd5e1',sw:1.2});
  b += `<g transform="translate(-30 0)">${diag(x+92,y+111,'Versione 1')}</g>`;
  return svg(W,H,b,'I quattro comandi: diagramma, relazione, tabelle selezionate, pacchetto');
}

// ---------- install ----------
function install() {
  const W=1260,H=300;
  let b = shadow + r(0,0,W,H,{rx:18,f:C.bg});
  const steps = [
    ['Scarica il file','dalla pagina delle release'],
    ['Apri Import Reference Data','in EA'],
    ['Scegli il file','scheda Import File'],
    ['Importa','gli Automation Scripts'],
  ];
  steps.forEach(([h,s],i)=>{
    const x = 20+i*310;
    b += r(x,20,290,260,{rx:14,f:'#fff',s:C.border});
    b += stepNum(x+38,56,String(i+1)) + t(x+62,54,h,{s:16,w:700}) + t(x+62,74,s,{s:13,f:C.slate});
    if (i<3) b += `<circle cx="${x+300}" cy="150" r="13" fill="#fff" stroke="${C.border}"/><path d="M${x+295} 150h10m-4-4 4 4-4 4" stroke="${C.teal}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  // 1 file icon
  let x = 20;
  b += `<g filter="url(#sh)"><path d="M${x+110} 108 h52 l20 20 v78 a4 4 0 0 1 -4 4 h-68 a4 4 0 0 1 -4 -4 v-94 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#cbd5e1"/></g><path d="M${x+162} 108 v16 a4 4 0 0 0 4 4 h16" fill="none" stroke="#cbd5e1"/>`;
  b += r(x+118,170,40,18,{rx:4,f:C.teal}) + t(x+138,183,'XML',{s:11,w:700,a:'middle',f:'#fff'});
  b += `<path d="M${x+146} 136 v22 m-8 -8 8 8 8 -8" stroke="${C.teal}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += t(x+145,246,'ea-cardinality-cleaner.xml',{s:13,w:600,a:'middle',m:1,f:C.ink});
  // 2 breadcrumb
  x = 330;
  const crumbs = ['Settings','Model','Transfer','Import Reference Data'];
  crumbs.forEach((c,k)=>{ const yy = 112+k*34; const last = k==3; const w = c.length*7.4+26; const xx = x+24+k*12;
    b += r(xx,yy,w,26,{rx:6,f:last?C.teal:'#fff',s:last?C.teal:'#cbd5e1'}) + t(xx+13,yy+18,c,{s:13,w:last?700:500,f:last?'#fff':C.ink});
    if (!last) b += t(xx+w+8,yy+18,'›',{s:15,f:C.muted}); });
  b += t(x+24,268,'Prima della 16: Configure al posto di Settings',{s:11.5,f:C.muted});
  // 3 select file
  x = 640;
  b += r(x+24,110,242,120,{rx:8,f:C.bg,s:'#e2e8f0'});
  b += r(x+24,110,100,28,{rx:6,f:'#fff',s:'#cbd5e1'}) + t(x+74,129,'Import File',{s:12.5,w:600,a:'middle'}) + t(x+174,129,'Shared File',{s:12.5,a:'middle',f:C.muted});
  b += r(x+40,156,124,28,{rx:5,f:'#fff',s:'#cbd5e1'}) + t(x+50,175,'ea-cardinality…',{s:12,m:1,f:C.slate});
  b += r(x+172,156,80,28,{rx:5,f:C.teal}) + t(x+212,175,'Select File',{s:12,w:700,a:'middle',f:'#fff'});
  b += cursor(x+228,176);
  // 4 checkbox + import
  x = 950;
  const opt = (yy,label,on) => r(x+40,yy,16,16,{rx:3,f:on?C.teal:'#fff',s:on?C.teal:'#cbd5e1'}) + (on?`<path d="M${x+44} ${yy+8}l3 3 6-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:'') + t(x+66,yy+13,label,{s:13,w:on?700:400,f:on?C.ink:C.muted});
  b += r(x+24,104,242,104,{rx:8,f:C.bg,s:'#e2e8f0'});
  b += opt(116,'Model Types',false) + opt(144,'Automation Scripts',true) + opt(172,'Patterns',false);
  b += r(x+150,220,100,30,{rx:6,f:C.teal}) + t(x+200,240,'Import',{s:13,w:700,a:'middle',f:'#fff'}) + cursor(x+228,238);
  return svg(W,H,b,'Installazione in quattro passi: scarica il file XML, apri Import Reference Data, scegli il file, importa Automation Scripts');
}

fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(out+'/banner.svg', banner('it'));
fs.writeFileSync(out+'/banner.en.svg', banner('en'));
fs.writeFileSync(out+'/prima-dopo.svg', beforeAfter('it'));
fs.writeFileSync(out+'/before-after.en.svg', beforeAfter('en'));
fs.writeFileSync(out+'/come-si-usa.svg', howTo());
fs.writeFileSync(out+'/comandi.svg', commands());
fs.writeFileSync(out+'/installazione.svg', install());
for (const k of ['diagram','link','tables','package']) fs.writeFileSync(out+'/comando-'+{diagram:'diagramma',link:'relazione',tables:'tabelle',package:'pacchetto'}[k]+'.svg', scope(k));
fs.writeFileSync(out+'/annulla-pulizia.svg', scope('undo'));
