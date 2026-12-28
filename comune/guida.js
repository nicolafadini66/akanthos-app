/* Guida comune delle app Akanthos – © 2026 Nicola Fadini, tutti i diritti riservati.
   Pulsante «?» in ogni app: spiega cosa si fa nella pagina e apre le altre app.
   L'app dichiara chi è con window.AK_APP (es. 'presenze') e, se vuole, window.AK_PAGINA() → chiave della pagina. */
(function(){
if(window.__akGuida)return;window.__akGuida=1;
const G='https://nicolafadini66.github.io/';
const APPS=[
 {id:'cantieri',nome:'Cantieri',url:G+'akanthos-app/cantieri/',dove:'PC',cosa:'Ogni lavoro dalla richiesta alla fattura'},
 {id:'presenze',nome:'Presenze cantiere',url:G+'akanthos-app/presenze/',dove:'telefono e PC',cosa:'Ore del giorno; statini e conteggi dal PC'},
 {id:'taccuino',nome:'Taccuino di scavo',url:G+'taccuino/',dove:'telefono e PC',cosa:'Schede US/USM degli scavi'},
 {id:'sondaggi',nome:'Taccuino sondaggi',url:G+'Taccuino-Sondaggi/',dove:'telefono e PC',cosa:'Trincee, US e sezioni'},
 {id:'matrix',nome:'Matrix di Harris',url:'https://claude.ai/artifact/D9NCupXzAzTCvq2UoEGSQy',dove:'PC',cosa:'Matrix dai rapporti stratigrafici'},
 {id:'fototel',nome:'Foto cantiere',url:G+'akanthos-app/foto/',dove:'telefono',cosa:'Scatta e dà subito il nome alle foto'},
 {id:'foto',nome:'Rinomina foto di scavo',url:'https://claude.ai/artifact/Vts4Jwzc4aJYaimLSihNcb',dove:'PC',cosa:'Rinomina le foto leggendo la lavagna'},
 {id:'filigrana',nome:'Filigrana planimetrie',url:G+'akanthos-app/filigrana/',dove:'PC',cosa:'Materico per le planimetrie da ortofoto'},
 {id:'ortofoto',nome:'Scarica ortofoto Rhino',url:G+'akanthos-app/ortofoto/',dove:'PC',cosa:'Ortofoto nadirale dal modello Rhino'},
 {id:'assistente',nome:'Assistente documenti',url:'',dove:'PC',cosa:'Si apre dall\'icona nella cartella App Akanthos del desktop'},
 {id:'vademecum',nome:'Vademecum (da leggere o stampare)',url:'https://claude.ai/artifact/UzGNrPD5tj3oS8869rocX2',dove:'PC',cosa:'Tutto il percorso di lavoro'}];
const T={
 presenze:{_:`<p><b>Presenze cantiere</b>: le ore di ogni giorno di cantiere, tue e dei collaboratori. Dal telefono si segnano le ore; dal PC si fanno statini, conteggi e PDF per il cliente.</p>`,
  giornata:`<ul><li>Scegli il giorno (Oggi, Ieri, L'altro ieri), poi il cantiere dalla tendina e le persone.</li><li><b>↻ Come l'ultima volta</b> ripete l'ultima giornata: cambia solo quello che serve.</li><li>Puoi dettare: poi <b>Compila dai dettati</b>.</li><li><b>Non in cantiere</b> per i giorni senza cantiere.</li><li>Il cantiere nuovo arriva da Cantieri (pagina Presenze del cantiere → Invia a Presenze).</li></ul>`,
  impostazioni:`<ul><li>Cantieri, collaboratori e voci di prezzo; <b>Salva</b> dopo ogni modifica.</li><li>Le tariffe dei contratti già fatti non vanno cambiate.</li></ul>`,
  completa:`<ul><li><b>Settimana</b> e <b>Mese</b>: statini e riepiloghi; <b>Anteprima PDF conteggio</b> e <b>Scarica PDF</b> per il cliente.</li><li>Dopo la fattura (in WEBDESK) segnala come contabilizzata, oppure in Cantieri → Dati → Fatturazione.</li></ul>`},
 taccuino:{_:`<p><b>Taccuino di scavo</b>: schede US/USM sul modello ICCD per gli scavi stratigrafici, condivise con l'équipe. Sul telefono si compila; dal PC si controlla, si fa il matrix e si esporta il PDF per la Soprintendenza.</p>
  <ul><li><b>Scavo</b>: scegli o crea lo scavo (si collega anche da Cantieri, pagina Taccuino).</li><li><b>Scheda</b>: compila la US, anche a voce, con i rapporti stratigrafici.</li><li><b>Elenco</b>: tutte le schede; <b>Validare</b>: approva le schede dell'équipe.</li><li><b>Matrix</b>, <b>Report</b>, <b>PDF / Stampa</b>, Excel: dal PC.</li><li>L'accesso è lo stesso PIN di Cantieri → Accesso alle app.</li></ul>`},
 sondaggi:{_:`<p><b>Taccuino sondaggi</b>: trincee e controlli in corso d'opera, con schede US e sezioni. Sul telefono si compila; dal PC report ed esportazioni.</p>
  <ul><li><b>Scavo</b>: scegli o crea il cantiere (si collega anche da Cantieri, pagina Taccuino).</li><li><b>Trincee</b>: aggiungi trincea o sondaggio, misure e quota raggiunta.</li><li><b>US</b>: schede delle unità della trincea, con spessori per la sezione.</li><li><b>Report</b> ed <b>Esporta</b>: testo del report, PDF e file per la relazione (dal PC).</li><li>L'accesso è lo stesso PIN di Cantieri → Accesso alle app.</li></ul>`},
 matrix:{_:`<p><b>Matrix di Harris</b>: costruisce il matrix dai rapporti stratigrafici, controlla i cicli e colora le US come nel Taccuino.</p><ul><li><b>Rapporti</b>: inserisci o incolla i rapporti tra le US.</li><li><b>Elenco US</b> e <b>Scheda</b>: tipo, periodo e colore di ogni unità.</li><li><b>Controlli</b>: cicli e rapporti contraddittori da correggere.</li><li><b>Esporta ▾</b>: PNG 300 dpi, SVG, PDF A3 orizzontale o A4, CSV; <b>Progetto</b> per la copia di sicurezza.</li></ul>`},
 fototel:{_:`<p><b>Foto cantiere</b>: scegli cosa fotografi e la foto nasce già con il suo nome, per esempio «cantiere_us 10».</p><ul><li><b>Scatta</b>: cantiere, sondaggio, unità e numero; poi <b>Con lavagna</b> o <b>Senza lavagna</b>. Le scelte restano per la foto dopo.</li><li><b>Rinomina</b>: scegli le foto già scattate dalla galleria, guardale una per una e poi dai il nome.</li><li><b>Foto</b>: tocca una foto per correggerla.</li><li><b>Invia</b> ogni sera, nella cartella _DA IPHONE-IPAD del cantiere: fino ad allora le foto stanno solo su questo telefono.</li></ul>`},
 foto:{_:`<p><b>Rinomina foto di scavo</b>: Claude legge la lavagna ingrandita e dà il nome «nome cantiere_us 10».</p><ul><li>Trascina la cartella <b>_DA IPHONE-IPAD</b> del cantiere, con quelle dei collaboratori o le tue da rinominare, e controlla il <b>nome del cantiere</b>.</li><li><b>Leggi le lavagne</b>, poi conferma o correggi le foto in <b>Da controllare</b>.</li><li>Per unire due gruppi scrivi lo stesso nome; per spostare una foto usa la tendina sotto la miniatura.</li><li><b>Scarica le foto</b>: vedi l'anteprima di cartelle e nomi, poi estrai lo ZIP nella cartella FOTO del cantiere: è già diviso in cartelle.</li></ul>`},
 filigrana:{_:`<p><b>Filigrana planimetrie</b>: dall'ortofotopiano ricava le linee del materico su fondo trasparente, da sovrapporre alla planimetria.</p><ul><li>Trascina l'ortofoto (JPG o PNG) e scegli una preimpostazione.</li><li>Regola tratto e pulizia guardando l'anteprima al 100%.</li><li><b>Elabora tutta l'immagine e scarica PNG</b>: ha la stessa misura dell'ortofoto e si sovrappone esattamente. La foto resta sul PC.</li></ul>`},
 ortofoto:{_:`<p><b>Scarica ortofoto Rhino</b>: scarica l'ortofoto della Regione (o Esri) dell'area del cantiere, già pronta da mettere in scala in Rhino.</p><ul><li>1 Trova la zona · 2 scegli area e dettaglio · 3 copia le coordinate · 4 scarica JPG e world file.</li><li>In Rhino: _Picture, poi le coordinate dei due angoli; infine _Lock.</li><li>Nella relazione cita la fonte dell'immagine.</li></ul>`},
 cantieri:{_:`<p>In Cantieri ogni pagina ha la sua spiegazione gialla (pulsante <b>Assistente</b> in alto). Qui sotto apri le altre app.</p>`}
};
let on=true;try{on=localStorage.getItem('ak-guida')!=='no'}catch(e){}
const app=window.AK_APP||'';const me=APPS.find(a=>a.id===app)||{nome:''};
const css=`#akG{position:fixed;right:12px;bottom:12px;z-index:2147483000;font-family:'Century Gothic',CenturyGothic,AppleGothic,sans-serif}
#akG .b{width:42px;height:42px;border-radius:50%;border:2px solid #4A1C14;background:#fff8e8;color:#4A1C14;font:700 20px/1 'Century Gothic',sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}
#akG.off .b{width:30px;height:30px;font-size:15px;opacity:.55}
#akG .p{position:absolute;right:0;bottom:52px;width:min(380px,calc(100vw - 24px));max-height:min(70vh,560px);overflow:auto;background:#fff;color:#222;border:1px solid #c9a14a;border-left:6px solid #c9a14a;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.25);padding:10px 14px;font-size:14px;line-height:1.45;text-align:left}
#akG .p h3{margin:4px 0 6px;font-size:15px;color:#4A1C14}#akG .p ul{margin:4px 0 8px;padding-left:18px}#akG .p li{margin:2px 0}
#akG .t{display:flex;gap:6px;margin-bottom:8px}#akG .t button{flex:1;padding:6px;border:1px solid #c9a14a;background:#fff;border-radius:6px;cursor:pointer;font:600 13px 'Century Gothic',sans-serif;color:#4A1C14}#akG .t button.s{background:#c9a14a;color:#fff}
#akG .ap{display:block;padding:6px 8px;margin:3px 0;border:1px solid #eee;border-radius:6px;text-decoration:none;color:#222}#akG a.ap:hover{background:#fff8e8}#akG .ap b{color:#4A1C14}#akG .ap span{display:block;font-size:12px;color:#666}
#akG .ap.qui{border-color:#c9a14a;background:#fff8e8}#akG .f{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #eee;margin-top:8px;padding-top:6px;font-size:12px;color:#666}#akG .f button{font:12px 'Century Gothic',sans-serif;border:1px solid #ccc;background:#fff;border-radius:5px;padding:3px 7px;cursor:pointer}
html.campo #akG{bottom:96px}@media (max-width:720px){#akG{bottom:96px;right:8px}}@media print{#akG{display:none!important}}`;
function testo(){const t=T[app]||{};let k='';try{k=window.AK_PAGINA?window.AK_PAGINA():''}catch(e){}return (t._||'')+(k&&t[k]?t[k]:'')}
function elenco(){return APPS.map(a=>a.url?`<a class="ap${a.id===app?' qui':''}" href="${a.url}" target="_blank" rel="noopener"><b>${a.nome}</b>${a.id===app?' (sei qui)':''}<span>${a.cosa} · ${a.dove}</span></a>`:`<div class="ap"><b>${a.nome}</b><span>${a.cosa}</span></div>`).join('')}
let box,vista='aiuto';
function disegna(){const p=box.querySelector('.p');if(!p)return;
 p.innerHTML=`<div class="t"><button data-v="aiuto" class="${vista==='aiuto'?'s':''}">Cosa si fa qui</button><button data-v="app" class="${vista==='app'?'s':''}">Le app Akanthos</button></div>
 ${vista==='aiuto'?(testo()||'<p>Apri «Le app Akanthos» per passare a un\'altra app.</p>'):elenco()}
 <div class="f"><span>${me.nome||'App Akanthos'}</span><button data-x="on">${on?'Assistente: acceso':'Assistente: spento'}</button></div>`;
 p.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{vista=b.dataset.v;disegna()});
 p.querySelector('[data-x]').onclick=()=>{on=!on;try{localStorage.setItem('ak-guida',on?'si':'no')}catch(e){};box.classList.toggle('off',!on);disegna()}}
function apri(x){let p=box.querySelector('.p');if(p&&!x){p.remove();return}if(!p){p=document.createElement('div');p.className='p';box.appendChild(p)}disegna()}
function monta(){if(document.getElementById('akG'))return;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 box=document.createElement('div');box.id='akG';if(!on)box.classList.add('off');box.innerHTML='<button class="b" title="Aiuto e altre app Akanthos" aria-label="Aiuto e altre app">?</button>';
 document.body.appendChild(box);box.querySelector('.b').onclick=()=>apri(false);
 /* assistente acceso: alla prima apertura del giorno mostra la spiegazione */
 let k='ak-guida-visto-'+app,oggi=new Date().toISOString().slice(0,10);try{if(on&&app!=='cantieri'&&innerWidth>800&&localStorage.getItem(k)!==oggi){localStorage.setItem(k,oggi);apri(true)}}catch(e){}}
window.akGuida={apri:()=>apri(true),aggiorna:()=>{if(box&&box.querySelector('.p'))disegna()},APPS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',monta);else monta();
})();
