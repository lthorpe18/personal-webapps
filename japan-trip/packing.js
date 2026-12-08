const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const categories=['Clothing','Winter & outdoor','Travel documents & money','Toiletries & health','Electronics','Cabin & travel bags','Girls’ travel packs','Luggage & laundry','Christmas & extras','Last-minute','Other'];
export const people=['Dad','Mum','B','F','Shared'];
export const isPacking=t=>String(t.category||'').startsWith('Packing: ');
export const ordinaryTasks=tasks=>(tasks||[]).filter(t=>!isPacking(t));
export const packingTasks=tasks=>(tasks||[]).filter(isPacking);
export function parsePacking(value){const s=String(value||'').replace(/^Packing: /,'');const i=s.indexOf(' | ');return i<0?{person:'Shared',category:s||'Other'}:{person:s.slice(0,i)||'Shared',category:s.slice(i+3)||'Other'};}
export function packingKey(person,category){return 'Packing: '+String(person||'Shared').trim().replaceAll('|','')+' | '+String(category||'Other').trim().replaceAll('|','');}
export const newPackingUI=()=>({person:'all',query:'',hidePacked:false,expanded:null,editMode:false,openNotes:[]});
const rank=(xs,x)=>xs.includes(x)?xs.indexOf(x):xs.length;
const done=rows=>rows.filter(t=>t.status==='done').length;
const pct=rows=>rows.length?Math.round(done(rows)/rows.length*100):0;
function prepare(tasks){return packingTasks(tasks).map(t=>({...t,...parsePacking(t.category)}));}
function visible(rows,ui){return rows.filter(t=>(ui.person==='all'||ui.person===t.person)&&(!ui.hidePacked||t.status!=='done')&&String([t.title,t.notes,t.person,t.category].join(' ')).toLowerCase().includes(ui.query.trim().toLowerCase()));}
function groups(rows){return [...new Set(rows.map(t=>t.category))].sort((a,b)=>rank(categories,a)-rank(categories,b)||a.localeCompare(b));}
export function packingAction(ui,action,button,tasks){
 const rows=prepare(tasks);
 if(action==='packing-person'){ui.person=button.dataset.person;ui.expanded=null;return true;}
 if(action==='packing-edit-mode'){ui.editMode=!ui.editMode;return true;}
 if(action==='packing-note'){const id=button.dataset.note;const notes=new Set(ui.openNotes||[]);if(notes.has(id))notes.delete(id);else notes.add(id);ui.openNotes=[...notes];return true;}
 if(action==='packing-filter'){ui.hidePacked=!ui.hidePacked;return true;}
 if(action==='packing-expand'){ui.expanded=groups(visible(rows,ui));return true;}
 if(action==='packing-collapse'){ui.expanded=[];return true;}
 if(action==='packing-section'){
  const cat=button.dataset.category,expanded=new Set(ui.expanded??(ui.query.trim()?groups(visible(rows,ui)):[]));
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
export function renderPacking(tasks,{canEdit=false,publicView=false,ui=newPackingUI()}={}){
 const rows=prepare(tasks);
 const available=[...new Set(rows.map(t=>t.person))].sort((a,b)=>rank(people,a)-rank(people,b)||a.localeCompare(b));
 const scoped=rows.filter(t=>ui.person==='all'||t.person===ui.person),shown=visible(rows,ui),cats=groups(shown);
 const add=(label,cat='Other',person=ui.person==='all'?'Shared':ui.person)=>canEdit?'<button type="button" class="button button-small" data-action="new-packing" data-category="'+esc(cat)+'" data-person="'+esc(person)+'">'+esc(label)+'</button>':'';
 const chip=(person,label,subset)=>'<button type="button" class="pack-chip '+(ui.person===person?'active':'')+'" data-action="packing-person" data-person="'+esc(person)+'" aria-pressed="'+(ui.person===person)+'"><span>'+esc(label)+'</span><b>'+done(subset)+'/'+subset.length+'</b>'+bar(subset)+'</button>';
 return '<div class="packing-view"><div class="pack-heading"><div><h2>Packing list</h2><p>'+(publicView?'Read only · ':'')+rows.length+' checks · '+(rows.length-done(rows))+' remaining</p></div>'+add('+ Item')+'</div>'+
 '<div class="pack-dashboard"><div class="pack-total"><div><strong>'+pct(scoped)+'%</strong><span>'+esc(ui.person==='all'?'Family':ui.person)+' packed</span></div><div class="pack-total-right"><b>'+done(scoped)+' / '+scoped.length+'</b><span>'+(scoped.length-done(scoped))+' left</span></div></div>'+bar(scoped)+'<div class="pack-chips">'+chip('all','Everyone',rows)+available.map(p=>chip(p,p,rows.filter(t=>t.person===p))).join('')+'</div></div>'+
 '<div class="pack-controls"><input type="search" id="packing-search" placeholder="Find an item…" aria-label="Search packing list" value="'+esc(ui.query)+'"><button class="button button-small '+(ui.hidePacked?'pack-active':'')+'" data-action="packing-filter" aria-pressed="'+ui.hidePacked+'">'+(ui.hidePacked?'Unpacked only':'All items')+'</button></div>'+
 '<div class="pack-section-tools"><span>'+shown.length+' checks shown</span><div>'+(canEdit?'<button data-action="packing-edit-mode" aria-pressed="'+!!ui.editMode+'">'+(ui.editMode?'Done editing':'Edit items')+'</button>':'')+'<button data-action="packing-expand">Expand all</button><button data-action="packing-collapse">Collapse all</button></div></div>'+
 (cats.length?cats.map(cat=>{
 const all=scoped.filter(t=>t.category===cat),items=shown.filter(t=>t.category===cat),open=ui.expanded===null?!!ui.query.trim():ui.expanded.includes(cat),complete=done(all)===all.length;
 return '<section class="pack-section"><button type="button" class="pack-section-head" data-action="packing-section" data-category="'+esc(cat)+'" aria-expanded="'+open+'"><span class="pack-section-title"><strong>'+esc(cat)+'</strong><small>'+done(all)+' / '+all.length+' packed</small></span><span class="pack-section-meter">'+bar(all)+'</span><span class="pack-chevron">'+(complete?'✓':open?'⌃':'⌄')+'</span></button>'+(open?'<div class="pack-section-body">'+renderItems(items,ui,canEdit,all)+(canEdit?'<div class="pack-section-add">'+add('+ Add item',cat)+'</div>':'')+'</div>':'')+'</section>';
 }).join(''):'<div class="empty"><strong>'+(rows.length?'No matching items':'No packing items yet')+'</strong><p>'+(rows.length?'Change filters or search.':'Add your first item.')+'</p>'+add('Add item')+'</div>')+'</div>';
}
