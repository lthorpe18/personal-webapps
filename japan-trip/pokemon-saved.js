import {renderNotes,noteLines} from './notes.js?v=1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const isPokemonCard=v=>String(v.category||'').trim().toLowerCase()==='pokémon cards';
function safeLink(url,label){try{const u=new URL(url);if(!['https:','http:'].includes(u.protocol))return '';return '<a class="button button-small" target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(label)+' ↗</a>';}catch{return '';}}
function price(v){const p=String(v.suggested_value||'').trim();if(!p)return '<span class="pokemon-price-empty">No price guide yet</span>';const match=p.match(/^(.*?)\s*\(([^)]+)\)$/);return '<span class="pokemon-price-label">Suggested value</span><strong class="pokemon-price-yen">'+esc(match?match[1]:p)+'</strong>'+(match?'<span class="pokemon-price-gbp">'+esc(match[2])+'</span>':'');}
function artwork(v,detail=false){return v.image_data_url?'<img class="'+(detail?'pokemon-detail-image':'pokemon-artwork')+'" src="'+esc(v.image_data_url)+'" alt="'+esc(v.title)+'" loading="lazy" decoding="async">':'<span class="pokemon-no-art">Artwork not saved</span>';}
export function renderPokemonCard(v,{editable=false,privacy='',actions=''}={}){
 const links=[],notes=[];for(const line of noteLines(v.notes)){const m=line.match(/^(.+?)\s*\|\s*(https?:\/\/\S+)$/);if(m)links.push(safeLink(m[2],m[1]));else notes.push(line);}
 const title=esc(v.title),done=v.status==='done';
 return '<article class="panel saved-card pokemon-card '+(done?'is-done':'')+'"><button type="button" class="pokemon-card-open" data-pokemon-open aria-label="View details for '+title+'"><span class="pokemon-art-stage">'+artwork(v)+(done?'<span class="pokemon-found">Found</span>':'')+'</span><span class="pokemon-tile-info"><span class="pokemon-card-name">'+title+'</span><span class="pokemon-price">'+price(v)+'</span><span class="pokemon-more">Details ›</span></span></button>'+ (privacy?'<div class="pokemon-privacy">'+privacy+'</div>':'')+'<dialog class="pokemon-card-dialog" aria-label="'+title+'"><div class="pokemon-detail-shell"><div class="ticket-heading"><div><p class="eyebrow">POKÉMON CARDS</p><h2>'+title+'</h2></div><button type="button" class="icon-button" data-pokemon-close aria-label="Close details">✕</button></div>'+(v.image_data_url?'<div class="pokemon-detail-art">'+artwork(v,true)+'</div>':'')+'<div class="pokemon-price pokemon-detail-price">'+price(v)+'</div>'+renderNotes(notes.join('\n'))+'<div class="saved-card-actions">'+safeLink(v.link_url,'Reference')+links.join('')+'</div>'+(editable?'<div class="saved-card-actions pokemon-detail-actions">'+actions+'</div>':'')+'</div></dialog></article>';
}
export function bindPokemonCardDetails(root=document){
 root.addEventListener('click',e=>{
  const open=e.target.closest('[data-pokemon-open]');
  if(open){const dlg=open.closest('.pokemon-card')?.querySelector('.pokemon-card-dialog');if(dlg&&!dlg.open)dlg.showModal();return;}
  const dlg=e.target.closest('.pokemon-card-dialog');if(!dlg)return;
  if(e.target===dlg||e.target.closest('[data-pokemon-close], [data-close-pokemon]'))dlg.close();
 },true);
}
