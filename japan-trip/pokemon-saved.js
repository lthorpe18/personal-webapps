import {renderNotes,noteLines} from './notes.js?v=1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const isPokemonCard=v=>String(v.category||'').trim().toLowerCase()==='pokémon cards';
function safeLink(url,label){try{const u=new URL(url);if(!['https:','http:'].includes(u.protocol))return '';return '<a class="button button-small" target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(label)+' ↗</a>';}catch{return '';}}
function price(v){const p=String(v.suggested_value||'').trim();if(!p)return '<span class="pokemon-price-empty">No price guide yet</span>';const match=p.match(/^(.*?)\s*\(([^)]+)\)$/);return '<span class="pokemon-price-label">Suggested value</span><strong class="pokemon-price-yen">'+esc(match?match[1]:p)+'</strong>'+(match?'<span class="pokemon-price-gbp">'+esc(match[2])+'</span>':'');}
function placeholderIcon(v){
 const c=String(v.category||'').toLowerCase();
 const path=/transport|train|rail|flight|bus/.test(c)?'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 10h14M8 21l2-3m4 0 2 3M9 14h.01M15 14h.01"/>':/luggage|packing/.test(c)?'<rect x="5" y="7" width="14" height="14" rx="2"/><path d="M9 7V4h6v3M9 11v6m6-6v6"/>':isPokemonCard(v)?'<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M8 12h8"/>':/food|restaurant/.test(c)?'<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18M19 3c-3 2-4 6-4 10h4m0-10v18"/>':'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/>';
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
}
function artwork(v,detail=false){
 if(v.image_data_url)return '<img class="'+(detail?'pokemon-detail-image':'pokemon-artwork')+'" src="'+esc(v.image_data_url)+'" alt="'+esc(v.title)+'" loading="lazy" decoding="async">';
 const category=esc(v.category||'General'),preview=noteLines(v.notes).map(s=>s.trim()).filter(s=>s&&!/^https?:|\|\s*https?:/i.test(s))[0]||'';
 return '<span class="saved-tile-placeholder">'+placeholderIcon(v)+'<span class="saved-placeholder-category">'+category+'</span>'+(isPokemonCard(v)?'<span class="saved-placeholder-preview">Artwork not saved</span>':preview?'<span class="saved-placeholder-preview">'+esc(preview)+'</span>':'')+'</span>';
}
export function renderPokemonCard(v,{editable=false,privacy='',actions=''}={}){
 const links=[],notes=[];for(const line of noteLines(v.notes)){const m=line.match(/^(.+?)\s*\|\s*(https?:\/\/\S+)$/);if(m)links.push(safeLink(m[2],m[1]));else notes.push(line);}
 const title=esc(v.title),category=esc(v.category||'General'),done=v.status==='done',pokemon=isPokemonCard(v),hasPrice=!!String(v.suggested_value||'').trim();
 const meta=hasPrice||pokemon?'<span class="pokemon-price">'+price(v)+'</span>':'<span class="saved-tile-meta"><span class="pill">'+category+'</span></span>';
 return '<article class="panel saved-card pokemon-card saved-unified-tile '+(done?'is-done':'')+'"><button type="button" class="pokemon-card-open" data-pokemon-open aria-label="View details for '+title+'"><span class="pokemon-art-stage">'+artwork(v)+(done?'<span class="pokemon-found">'+(pokemon?'Found':'Done')+'</span>':'')+'</span><span class="pokemon-tile-info"><span class="pokemon-card-name">'+title+'</span>'+meta+'<span class="pokemon-more">Details ›</span></span></button>'+(privacy?'<div class="pokemon-privacy">'+privacy+'</div>':'')+'<dialog class="pokemon-card-dialog" aria-label="'+title+'"><div class="pokemon-detail-shell"><div class="ticket-heading"><div><p class="eyebrow">'+category+'</p><h2>'+title+'</h2></div><button type="button" class="icon-button" data-pokemon-close aria-label="Close details">✕</button></div>'+(v.image_data_url?'<div class="pokemon-detail-art">'+artwork(v,true)+'</div>':'')+(hasPrice||pokemon?'<div class="pokemon-price pokemon-detail-price">'+price(v)+'</div>':'')+renderNotes(notes.join('\n'))+'<div class="saved-card-actions">'+safeLink(v.link_url,pokemon?'Reference':'Open link')+links.join('')+'</div>'+(editable?'<div class="saved-card-actions pokemon-detail-actions">'+actions+'</div>':'')+'</div></dialog></article>';
}
export function bindPokemonCardDetails(root=document){
 root.addEventListener('click',e=>{
  const open=e.target.closest('[data-pokemon-open]');
  if(open){const dlg=open.closest('.pokemon-card')?.querySelector('.pokemon-card-dialog');if(dlg&&!dlg.open)dlg.showModal();return;}
  const dlg=e.target.closest('.pokemon-card-dialog');if(!dlg)return;
  if(e.target===dlg||e.target.closest('[data-pokemon-close], [data-close-pokemon]'))dlg.close();
 },true);
}
