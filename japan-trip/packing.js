const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const categories=['Clothing','Winter & outdoor','Travel documents & money','Toiletries & health','Electronics','Cabin & travel bags','Girls’ travel packs','Luggage & laundry','Christmas & extras','Last-minute','Heathrow overnight','Other'];
export const people=['Dad','Mum','B','F','Shared'];
export const isPacking=t=>String(t.category||'').startsWith('Packing: ');
export const isBagName=t=>String(t.category||'').startsWith('Packing bag name: ');
export const ordinaryTasks=tasks=>(tasks||[]).filter(t=>!isPacking(t)&&!isBagName(t));
export const packingTasks=tasks=>(tasks||[]).filter(isPacking);
export const bags=[
 ['overnight','Heathrow overnight bag','Hotel only · leave in car','Shared','Hotel'],
 ['dad-backpack','Dad’s backpack','Underseat','Dad','Personal'],
 ['dad-cabin','Dad’s duffel','Cabin','Dad','Personal'],
 ['mum-backpack','Mum’s backpack','Underseat','Mum','Personal'],
 ['mum-cabin','Mum’s duffel','Cabin','Mum','Personal'],
 ['b-backpack','B’s backpack','Underseat','B','Personal'],
 ['b-cabin','B’s wheelie','Cabin','B','Personal'],
 ['f-backpack','F’s backpack','Underseat','F','Personal'],
 ['f-cabin','F’s wheelie','Cabin','F','Personal'],
 ['hold-winter','Hold 1 · Winter gear','Checked luggage','Shared','Hold'],
 ['hold-christmas','Hold 2 · Christmas & extras','Checked luggage','Shared','Hold'],
 ['departure','Departure checks','Not a bag · before leaving for the flight','Shared','Checks'],
 ['unassigned','Unassigned','Choose a bag','Shared','Other']
];
export const renameableBags=bags.filter(b=>!['departure','unassigned'].includes(b[0]));
export const bagNameKey=id=>'Packing bag name: '+id;
export function bagNames(tasks){
 const names=Object.create(null);
 for(const t of [...(tasks||[])].filter(isBagName).sort((a,b)=>String(a.updated_at||'').localeCompare(String(b.updated_at||''))||String(a.id).localeCompare(String(b.id)))){
 const id=t.category.slice('Packing bag name: '.length),name=String(t.title||'').trim();
 if(renameableBags.some(b=>b[0]===id)&&name)names[id]=name;
 }
 return names;
}
export const bagLabel=(id,names={})=>names[id]||bags.find(b=>b[0]===id)?.[1]||'Unassigned';
export function parsePacking(value){const s=String(value||'').replace(/^Packing: /,'');const parts=s.split(' | ');return parts.length===1?{person:'Shared',category:s||'Other',bag:'unassigned'}:{person:parts[0]||'Shared',category:parts[1]||'Other',bag:bags.some(b=>b[0]===parts[2])?parts[2]:'unassigned'};}
export function packingKey(person,category,bag='unassigned'){return 'Packing: '+String(person||'Shared').trim().replaceAll('|','')+' | '+String(category||'Other').trim().replaceAll('|','')+' | '+(bags.some(b=>b[0]===bag)?bag:'unassigned');}
export const newPackingUI=()=>({person:'all',query:'',hidePacked:false,expanded:null,editMode:false,openNotes:[],mode:null,toolsOpen:false});
const rank=(xs,x)=>xs.includes(x)?xs.indexOf(x):xs.length;
const done=rows=>rows.filter(t=>t.status==='done').length;
const pct=rows=>rows.length?Math.round(done(rows)/rows.length*100):0;
function prepare(tasks){return packingTasks(tasks).map(t=>({...t,...parsePacking(t.category)}));}
function visible(rows,ui){return rows.filter(t=>(ui.person==='all'||ui.person===t.person)&&(!ui.hidePacked||t.status!=='done')&&String([t.title,t.notes,t.person,t.category,bagLabel(t.bag,ui.bagNames)].join(' ')).toLowerCase().includes(ui.query.trim().toLowerCase()));}
function groups(rows){return [...new Set(rows.map(t=>t.category))].sort((a,b)=>rank(categories,a)-rank(categories,b)||a.localeCompare(b));}
function modeFor(ui,rows){return ui.mode||(rows.some(t=>t.bag!=='unassigned')?'bags':'people');}
function sectionKeys(rows,ui){return modeFor(ui,rows)==='bags'?bags.filter(b=>rows.some(t=>t.bag===b[0])).map(b=>b[0]):groups(rows);}
export function packingAction(ui,action,button,tasks){
 const rows=prepare(tasks);ui.bagNames=bagNames(tasks);ui.mode??=modeFor(ui,rows);
 if(action==='packing-clear-filters'){ui.person='all';ui.query='';ui.hidePacked=false;ui.expanded=null;return true;}
 if(action==='packing-tools'){ui.toolsOpen=!ui.toolsOpen;return true;}
 if(action==='packing-mode'){ui.mode=button.dataset.mode;ui.expanded=null;return true;}
 if(action==='packing-person'){ui.person=button.dataset.person;ui.expanded=null;return true;}
 if(action==='packing-edit-mode'){ui.editMode=!ui.editMode;return true;}
 if(action==='packing-note'){const id=button.dataset.note;const notes=new Set(ui.openNotes||[]);if(notes.has(id))notes.delete(id);else notes.add(id);ui.openNotes=[...notes];return true;}
 if(action==='packing-filter'){ui.hidePacked=!ui.hidePacked;return true;}
 if(action==='packing-expand'){ui.expanded=sectionKeys(visible(rows,ui),ui);return true;}
 if(action==='packing-collapse'){ui.expanded=[];return true;}
 if(action==='packing-section'){
  const cat=button.dataset.category,expanded=new Set(ui.expanded??(ui.query.trim()?sectionKeys(visible(rows,ui),ui):[]));
  if(expanded.has(cat))expanded.delete(cat);else expanded.add(cat);ui.expanded=[...expanded];return true;
 }
 return false;
}
function bar(rows){return '<progress class="pack-bar" aria-label="Packing progress" max="'+Math.max(1,rows.length)+'" value="'+done(rows)+'"></progress>';}
function check(t,canEdit){
 return '<label class="pack-cell-hit"><input class="task-check" type="checkbox" data-task-check="'+esc(t.id)+'" aria-label="Packed '+esc(t.title)+' — '+esc(t.person)+'" '+(t.status==='done'?'checked ':'')+(canEdit?'':'disabled ')+'></label>';
}
function edit(t){return '<button type="button" class="pack-cell-edit '+(t.status==='done'?'is-packed':'')+'" data-action="edit-task" data-id="'+esc(t.id)+'" aria-label="Edit '+esc(t.title)+' — '+esc(t.person)+'">✎</button>';}
function renderItems(rows,ui,canEdit,allRows=rows){
 const items=new Map();
 for(const t of rows){const k=JSON.stringify([t.title,t.notes||'',t.visibility||'shared']);if(!items.has(k))items.set(k,[]);items.get(k).push(t);}
 const columns=[...new Set(allRows.map(t=>t.person))].sort((a,b)=>rank(people,a)-rank(people,b)||a.localeCompare(b));
 const header=columns.map(p=>'<th scope="col" class="pack-check-col" title="'+esc(p)+'">'+esc(p==='Shared'?'All':p)+'</th>').join('');
 const body=[...items.values()].sort((a,b)=>String(a[0].title).localeCompare(String(b[0].title))||String(a[0].id).localeCompare(String(b[0].id))).map(set=>{
  const first=set[0],finished=set.every(t=>t.status==='done'),priv=first.visibility==='private'?'<span class="pack-private">Private</span>':'',noteOpen=(ui.openNotes||[]).includes(first.id);
  const title=first.notes?'<button type="button" class="pack-note-toggle" data-action="packing-note" data-note="'+esc(first.id)+'" aria-expanded="'+noteOpen+'">'+esc(first.title)+' <span class="pack-note-dot" aria-label="Notes available">ⓘ</span></button>':esc(first.title);
  const cells=columns.map(p=>{const matches=set.filter(t=>t.person===p);return '<td class="pack-check-cell">'+(matches.length?matches.map(t=>ui.editMode&&canEdit?edit(t):check(t,canEdit)).join(''):'<span class="pack-na" aria-label="Not applicable">–</span>')+'</td>';}).join('');
  return '<tr class="'+(finished?'pack-done':'')+'"><th scope="row" class="pack-item-name">'+title+priv+'</th>'+cells+'</tr>'+(noteOpen&&first.notes?'<tr class="pack-note-row"><td colspan="'+(columns.length+1)+'">'+esc(first.notes)+'</td></tr>':'');
 }).join('');
 return '<div class="pack-table-wrap"><table class="pack-table" style="--pack-cols:'+columns.length+'"><colgroup><col>'+columns.map(()=>'<col class="pack-check-width">').join('')+'</colgroup><thead><tr><th scope="col" class="pack-table-label">Item</th>'+header+'</tr></thead><tbody>'+body+'</tbody></table></div>';
}
function renderBagItems(rows,ui,canEdit,bag){
 const sorted=[...rows].sort((a,b)=>rank(categories,a.category)-rank(categories,b.category)||String(a.title).localeCompare(String(b.title))||rank(people,a.person)-rank(people,b.person));
 let last='';
 return '<table class="pack-table pack-bag-table"><colgroup><col><col class="pack-check-width"></colgroup><tbody>'+sorted.map(t=>{
 const head=!ui.hidePacked&&t.category!==last?'<tr class="pack-bag-subhead"><th colspan="2">'+esc(t.category)+'</th></tr>':'';
 last=t.category;
 const open=(ui.openNotes||[]).includes(t.id),hasNote=!!t.notes;
 const category=ui.hidePacked?'<span class="pack-inline-category">'+esc(t.category)+'</span>':'';
 const owner=t.person!==bag[3]?'<span class="pack-owner-tag">'+esc(t.person)+'</span>':'';
 const priv=t.visibility==='private'?'<span class="pack-private">Private</span>':'';
 const title=hasNote?'<button type="button" class="pack-note-toggle" data-action="packing-note" data-note="'+esc(t.id)+'" aria-expanded="'+open+'">'+esc(t.title)+' <span class="pack-note-dot">ⓘ</span></button>':esc(t.title);
 return head+'<tr class="'+(t.status==='done'?'pack-done':'')+'"><th scope="row" class="pack-item-name">'+title+owner+priv+category+'</th><td class="pack-check-cell">'+(ui.editMode&&canEdit?edit(t):check(t,canEdit))+'</td></tr>'+(open&&hasNote?'<tr class="pack-note-row"><td colspan="2">'+esc(t.notes)+'</td></tr>':'');
 }).join('')+'</tbody></table>';
}
function renderBagSections(scoped,shown,ui,canEdit,add,force=false){
 const sections=bags.filter(b=>force&&!['unassigned','departure'].includes(b[0])?ui.person==='all'||b[3]===ui.person||scoped.some(t=>t.bag===b[0]):scoped.some(t=>t.bag===b[0]));
 let lastGroup='';
 return sections.map(b=>{
 const [id,defaultLabel,kind,owner,group]=b,label=bagLabel(id,ui.bagNames),all=scoped.filter(t=>t.bag===id),items=shown.filter(t=>t.bag===id);
 if((ui.hidePacked||ui.query.trim())&&!items.length)return '';
 const open=ui.expanded===null?!!ui.query.trim():ui.expanded.includes(id),complete=all.length>0&&done(all)===all.length;
 const groupKey=group==='Personal'?owner:group;
 const heading=groupKey!==lastGroup?'<div class="pack-bag-group" data-pack-group="'+esc(groupKey.toLowerCase())+'"><span>'+esc(group==='Personal'?owner:group==='Hotel'?'Heathrow':group==='Hold'?'Hold luggage':group==='Checks'?'Departure':'Unassigned')+'</span></div>':'';
 lastGroup=groupKey;
 const desc=id==='overnight'?'<details class="pack-bag-info"><summary>Overnight bag instructions</summary><p class="pack-bag-advice">Pack separately for the Heathrow hotel. Transfer travel items to their flight bags the next morning; leave this bag and dirty UK clothes in the car. These are separate hotel-prep checks.</p></details>':'';
 return heading+'<section class="pack-section pack-bag-card '+(complete?'pack-complete ':'')+(id==='overnight'?'pack-overnight':'')+'" data-pack-group="'+esc(groupKey.toLowerCase())+'"><button type="button" class="pack-section-head" data-action="packing-section" data-category="'+esc(id)+'" aria-expanded="'+open+'"><span class="pack-section-title"><strong>'+esc(label)+'</strong><small>'+esc(kind)+' · '+done(all)+'/'+all.length+' packed</small></span><span class="pack-bag-status">'+(complete?'Packed':all.length-done(all)+' left')+'</span><span class="pack-chevron">'+(complete?'✓':open?'⌃':'⌄')+'</span></button>'+(open?'<div class="pack-section-body">'+desc+(items.length?renderBagItems(items,ui,canEdit,b):'<p class="pack-bag-advice">No items assigned.</p>')+(canEdit&&(ui.toolsOpen||ui.editMode)?'<div class="pack-section-add">'+add('+ Add item',id==='overnight'?'Heathrow overnight':id==='departure'?'Last-minute':'Other',ui.person==='all'?owner:ui.person,id)+(renameableBags.some(b=>b[0]===id)?' <button type="button" class="button button-small" data-action="rename-bag" data-bag="'+esc(id)+'">Rename</button>':'')+'</div>':'')+'</div>':'')+'</section>';
 }).join('');
}
export function renderPacking(tasks,{canEdit=false,publicView=false,ui=newPackingUI()}={}){
 ui.bagNames=bagNames(tasks);
 const rows=prepare(tasks),mode=modeFor(ui,rows),hasBags=rows.some(t=>t.bag!=='unassigned');
 const available=[...new Set(rows.map(t=>t.person))].sort((a,b)=>rank(people,a)-rank(people,b)||a.localeCompare(b));
 const scoped=rows.filter(t=>ui.person==='all'||t.person===ui.person),shown=visible(rows,ui),cats=groups(shown);
 const flight=scoped.filter(t=>!['overnight','departure'].includes(t.bag)),hotel=scoped.filter(t=>t.bag==='overnight'),departure=scoped.filter(t=>t.bag==='departure');
 const add=(label,cat='Other',person=ui.person==='all'?'Shared':ui.person,bag='unassigned')=>canEdit?'<button type="button" class="button button-small" data-action="new-packing" data-category="'+esc(cat)+'" data-person="'+esc(person)+'" data-bag="'+esc(bag)+'">'+esc(label)+'</button>':'';
 const chip=(person,label,subset)=>'<button type="button" class="pack-chip '+(ui.person===person?'active':'')+'" data-action="packing-person" data-person="'+esc(person)+'" aria-pressed="'+(ui.person===person)+'"><span>'+esc(label)+'</span><b>'+done(subset)+'/'+subset.length+'</b>'+bar(subset)+'</button>';
 const modeButton=(id,label)=>'<button type="button" data-action="packing-mode" data-mode="'+id+'" aria-pressed="'+(mode===id)+'" class="'+(mode===id?'active':'')+'">'+label+'</button>';
 const body=mode==='bags'?renderBagSections(scoped,shown,ui,canEdit,add,hasBags):cats.map(cat=>{
 const all=scoped.filter(t=>t.category===cat),items=shown.filter(t=>t.category===cat),open=ui.expanded===null?!!ui.query.trim():ui.expanded.includes(cat),complete=done(all)===all.length;
 return '<section class="pack-section"><button type="button" class="pack-section-head" data-action="packing-section" data-category="'+esc(cat)+'" aria-expanded="'+open+'"><span class="pack-section-title"><strong>'+esc(cat)+'</strong><small>'+done(all)+' / '+all.length+' packed</small></span><span class="pack-section-meter">'+bar(all)+'</span><span class="pack-chevron">'+(complete?'✓':open?'⌃':'⌄')+'</span></button>'+(open?'<div class="pack-section-body">'+renderItems(items,ui,canEdit,all)+(canEdit&&(ui.toolsOpen||ui.editMode)?'<div class="pack-section-add">'+add('+ Add item',cat)+'</div>':'')+'</div>':'')+'</section>';
 }).join('');
 const progress=hasBags?flight:scoped;
 const filtersActive=ui.person!=='all'||ui.hidePacked||!!ui.query.trim();
 const toolsButton='<button type="button" class="pack-toolbar-button '+(filtersActive?'pack-active':'')+'" data-action="packing-tools" aria-expanded="'+!!ui.toolsOpen+'" aria-label="Packing options">Options'+(filtersActive?' •':'')+' '+(ui.toolsOpen?'⌃':'⌄')+'</button>';
 const hideButton='<button type="button" class="pack-toolbar-button pack-hide-packed '+(ui.hidePacked?'pack-active':'')+'" data-action="packing-filter" aria-pressed="'+ui.hidePacked+'">Hide packed</button>';
 const modeSwitch='<div class="pack-mode-tabs" role="group" aria-label="Packing view">'+modeButton('bags','By bag')+modeButton('people','By person')+'</div>';
 const tools=ui.toolsOpen?'<div class="pack-options"><div class="pack-controls"><input type="search" id="packing-search" placeholder="Find an item…" aria-label="Search packing list" value="'+esc(ui.query)+'"></div><div class="pack-chips">'+chip('all','Everyone',rows)+available.map(p=>chip(p,p,rows.filter(t=>t.person===p))).join('')+'</div><div class="pack-section-tools"><span>'+shown.length+' checks shown</span><div><button data-action="packing-expand">Expand all</button><button data-action="packing-collapse">Collapse all</button></div></div>'+(canEdit?'<div class="pack-option-actions"><button type="button" class="button button-small" data-action="packing-edit-mode" aria-pressed="'+!!ui.editMode+'">'+(ui.editMode?'Done editing':'Edit items')+'</button>'+(hasBags?'<button type="button" class="button button-small" data-action="rename-bag">Rename bags</button>':'')+'</div>':'')+'</div>':'';
 const summary='<div class="pack-summary"><div class="pack-summary-main"><strong>'+done(progress)+' / '+progress.length+'</strong><span>'+(hasBags?' flight packed':' packed')+'</span><span class="pack-summary-percent">'+pct(progress)+'%</span></div>'+bar(progress)+(hasBags?'<div class="pack-stage-counts">'+(hotel.length?'<span>Hotel <b>'+done(hotel)+'/'+hotel.length+'</b></span>':'')+(departure.length?'<span>Departure checks <b>'+done(departure)+'/'+departure.length+'</b></span>':'')+'</div>':'')+'</div>';
 return '<div class="packing-view '+(ui.hidePacked?'pack-unpacked-view':'')+'"><div class="pack-heading"><div><h2>Packing list</h2>'+(publicView?'<p>Read only</p>':'')+'</div>'+add('+ Item')+'</div>'+summary+
 '<div class="pack-toolbar">'+modeSwitch+hideButton+toolsButton+'</div>'+
 (filtersActive?'<div class="pack-filter-summary"><span>'+esc(ui.person==='all'?'Everyone':ui.person)+(ui.hidePacked?' · Unpacked only':'')+(ui.query.trim()?' · '+esc(ui.query.trim()):'')+'</span><button type="button" data-action="packing-clear-filters">Clear</button></div>':'')+
 (ui.editMode&&canEdit?'<div class="pack-edit-banner"><span>Editing items</span><button type="button" data-action="packing-edit-mode">Done</button></div>':'')+tools+
 (body||'<div class="empty"><strong>'+(rows.length?'No matching items':'No packing items yet')+'</strong><p>'+(rows.length?'Change filters or search.':'Add your first item.')+'</p>'+add('Add item')+'</div>')+'</div>';
}
