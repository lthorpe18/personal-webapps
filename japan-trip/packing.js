const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const categories=['Travel documents & money','Clothing — each adult','Clothing — each child','Winter & outdoor','Toiletries & health','Electronics','Cabin & travel bags','Girls’ travel packs','Luggage & laundry','Christmas & extras','Last-minute','Other'];
export const isPacking=t=>String(t.category||'').startsWith('Packing: ');
export const ordinaryTasks=tasks=>(tasks||[]).filter(t=>!isPacking(t));
export const packingTasks=tasks=>(tasks||[]).filter(isPacking);
export function renderPacking(tasks,{canEdit=false,hidePacked=false,publicView=false}={}){
 const rows=packingTasks(tasks),done=rows.filter(t=>t.status==='done').length;
 const groups=[...new Set(rows.map(t=>t.category.slice(9)))].sort((a,b)=>(categories.indexOf(a)<0?99:categories.indexOf(a))-(categories.indexOf(b)<0?99:categories.indexOf(b))||a.localeCompare(b));
 const add=(label,cat='Other')=>canEdit?'<button type="button" class="button button-small" data-action="new-packing" data-category="'+esc(cat)+'">'+esc(label)+'</button>':'';
 return '<div class="section-head"><div><h2>Packing list</h2><p>'+done+' of '+rows.length+' packed'+(publicView?' · Read only':'')+'</p></div>'+add('+ Item')+'</div>'+
 '<div class="panel" style="margin-bottom:12px"><progress aria-label="Packing progress" max="'+Math.max(1,rows.length)+'" value="'+done+'" style="width:100%;height:12px;accent-color:var(--pine)"></progress><div class="task-meta" style="margin-top:8px">'+(rows.length-done)+' left to pack · '+(rows.length?Math.round(done/rows.length*100):0)+'%</div><button type="button" class="button button-small" data-action="packing-filter" aria-pressed="'+hidePacked+'">'+(hidePacked?'Show packed items':'Hide packed items')+'</button></div>'+
 (rows.length?groups.map(cat=>{
 const all=rows.filter(t=>t.category==='Packing: '+cat),shown=all.filter(t=>!hidePacked||t.status!=='done').sort((a,b)=>Number(a.status==='done')-Number(b.status==='done')||String(a.title).localeCompare(String(b.title)));
 if(!shown.length&&hidePacked)return '';
 return '<section class="stack" style="margin-bottom:20px"><div class="section-head"><div><h3>'+esc(cat)+'</h3><p>'+all.filter(t=>t.status==='done').length+' / '+all.length+'</p></div>'+add('+ Item',cat)+'</div>'+shown.map(t=>'<div class="task-row"><input class="task-check" type="checkbox" data-task-check="'+esc(t.id)+'" aria-label="Packed '+esc(t.title)+'" '+(t.status==='done'?'checked ':'')+(canEdit?'':'disabled ')+'><div class="task-body"><span class="task-title '+(t.status==='done'?'complete':'')+'">'+esc(t.title)+'</span>'+(t.notes?'<p class="task-meta" style="display:block;margin-top:4px">'+esc(t.notes)+'</p>':'')+'</div>'+(canEdit?'<button class="icon-button" data-action="edit-task" data-id="'+esc(t.id)+'" aria-label="Edit packing item">✎</button>':'')+'</div>').join('')+'</section>';
 }).join('')||'<div class="empty">Everything is packed.</div>':'<div class="empty"><strong>No packing items yet</strong><p>Add items to your trip packing list.</p>'+add('Add first item')+'</div>');
}
