import {navigationIcon,buildTripView} from './trip-view.js?v=5';
import {ordinaryTasks,packingTasks,parsePacking} from './packing.js?v=7';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const primaryNav=[['home','Home'],['plan','Plan'],['packing','Packing'],['wallet','Wallet'],['more','More']];
export function destination(tab,moreTab='menu'){return tab==='more'&&moreTab==='packing'?'packing':tab;}
export function activeDestination(tab,moreTab='menu'){const d=destination(tab,moreTab);return primaryNav.some(([k])=>k===d)?d:'more';}
export function routeFor(key,publicView=false){
 if(publicView)return {tab:key,moreTab:'menu'};
 if(key==='packing')return {tab:'more',moreTab:'packing'};
 if(['explore','saved','decisions','settings'].includes(key))return {tab:'more',moreTab:key};
 return {tab:key,moreTab:'menu'};
}
export function renderNavigation(tab,moreTab='menu',publicView=false){
 const active=activeDestination(tab,moreTab);
 return primaryNav.map(([id,label])=>'<button type="button" class="nav-link '+(active===id?'active':'')+'" data-destination="'+id+'" aria-label="'+label+'" '+(active===id?'aria-current="page"':'')+'><span class="nav-ico">'+navigationIcon(id)+'</span><span class="nav-label">'+label+'</span></button>').join('');
}
const shortDate=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}):'';
const fullDate=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}):'';
function entries(data,publicView){
 const tasks=ordinaryTasks(data.tasks),packing=packingTasks(data.tasks),flight=packing.filter(t=>!['overnight','departure'].includes(parsePacking(t.category).bag));
 const reminders=data.trip_reminders||[],saved=reminders.filter(r=>!String(r.category||'').startsWith('Explore:')),ideas=reminders.filter(r=>String(r.category||'').startsWith('Explore:'));
 const rows=[
 ['plan','Plan','Day-by-day itinerary'],
 ['packing','Packing',flight.length?flight.filter(t=>t.status==='done').length+' / '+flight.length+' flight packed':'Packing checklist'],
 ['wallet','Wallet','Bookings & tickets'],
 ['tasks','Tasks',tasks.filter(t=>t.status!=='done').length+' outstanding'],
 ...(!publicView?[['costs','Costs','Payments & repayments']]:[]),
 ['explore','Explore',ideas.length+' ideas'],
 ['saved','Saved',saved.filter(t=>t.status!=='done').length+' active'],
 ['decisions','Decisions',(data.decisions||[]).length+' decisions'],
 ...(!publicView?[['settings','Settings','Trips, access & account']]:[])
 ];
 return rows;
}
function tile(row,list=false){const [key,title,sub]=row;return '<button type="button" class="'+(list?'hub-row':'hub-tile')+'" data-destination="'+esc(key)+'"><span class="hub-icon">'+navigationIcon(key)+'</span><span class="hub-tile-text"><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small></span><span class="hub-arrow" aria-hidden="true">›</span></button>';}
export function renderDirectory(data,{publicView=false}={}){
 return '<div class="hub-directory">'+entries(data,publicView).filter(r=>!['plan','packing','wallet'].includes(r[0])).map(r=>tile(r,true)).join('')+'</div>';
}
export function renderHome(trip,data,{today='',publicView=false}={}){
 if(!trip)return '';
 const model=buildTripView(trip,data),dates=[...model.byDate.keys()];
 const date=dates.find(d=>d>=today)||null;
 const next=date?model.byDate.get(date):null;
 const before=today&&trip.start_date&&today<trip.start_date;
 const during=today&&trip.start_date&&trip.end_date&&today>=trip.start_date&&today<=trip.end_date;
 const count=before?Math.round((Date.parse(trip.start_date)-Date.parse(today))/86400000):null;
 const timing=before?count+' '+(count===1?'day':'days')+' until departure':during?'Day '+(Math.round((Date.parse(today)-Date.parse(trip.start_date))/86400000)+1)+' of '+(Math.round((Date.parse(trip.end_date)-Date.parse(trip.start_date))/86400000)+1):'';
 const title=timing||trip.destination||trip.title;
 const relevant=next?.events||[];
 const quick=next?'<section class="hub-next"><div class="hub-next-heading"><div><span class="hub-kicker">'+(date===today?'Today':'Next in your plan')+'</span><strong>'+esc(fullDate(date))+'</strong></div><button type="button" class="hub-text-button" data-destination="plan" data-home-day="'+esc(date)+'">Open plan ›</button></div>'+(relevant.length?'<div class="hub-events">'+relevant.slice(0,2).map(e=>'<button type="button" class="hub-event" data-detail="'+esc(e.key)+'"><span class="hub-event-icon">'+navigationIcon(e.kind)+'</span><span>'+esc(e.title)+'</span><span class="hub-arrow" aria-hidden="true">›</span></button>').join('')+'</div>':'<p class="hub-empty-day">No fixed activities.</p>')+(next.stay?'<div class="hub-stay">'+navigationIcon('stay')+'<span>'+esc(next.stay.title)+'</span></div>':'')+'</section>':'';
 const all=entries(data,publicView);
 return '<div class="hub-home"><section class="hub-trip"><span>'+esc(trip.destination||'Trip')+'</span><strong>'+esc(title)+'</strong><small>'+esc(shortDate(trip.start_date))+' – '+esc(shortDate(trip.end_date))+'</small></section>'+quick+'<div class="hub-grid">'+all.map(r=>tile(r)).join('')+'</div></div>';
}
