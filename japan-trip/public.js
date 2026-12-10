import {isPokemonCard,renderPokemonCard,bindPokemonCardDetails} from './pokemon-saved.js?v=1';
import {ordinaryTasks,packingTasks,renderPacking,newPackingUI,packingAction} from './packing.js?v=7';
import {navigationIcon,buildTripView,renderPlan,renderWallet,renderItemDetail} from './trip-view.js?v=5';
import {renderNavigation,renderHome,renderDirectory,routeFor} from './navigation.js?v=1';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const config=window.TRIP_PLANNER_CONFIG||{};
const state={tab:'home',selectedDay:null,detailKey:null,walletSearch:'',walletFilter:'all',trip:null,data:{tasks:[],trip_stops:[],activities:[],bookings:[],decisions:[],transport_legs:[],trip_assets:[],trip_reminders:[]}};

const day=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}):'Date to confirm';
const today=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:state.trip?.timezone||'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),v=Object.fromEntries(parts.map(x=>[x.type,x.value]));return v.year+'-'+v.month+'-'+v.day;};
function nav(){return renderNavigation(state.tab,'menu',true);}

function renderTasks(){return '<div class="section-head"><div><h2>Trip checklist</h2><p>Read only</p><button class="button button-small" data-tab="packing">Packing list · '+packingTasks(state.data.tasks).filter(t=>t.status!=='done').length+' left ↗</button></div></div><div class="stack">'+ordinaryTasks(state.data.tasks).sort((a,b)=>(a.priority||3)-(b.priority||3)).map(t=>'<div class="task-row"><input class="task-check" type="checkbox" disabled '+(t.status==='done'?'checked':'')+' aria-label="'+esc(t.title)+'"><div class="task-body"><span class="task-title '+(t.status==='done'?'complete':'')+'">'+esc(t.title)+'</span><div class="task-meta">'+esc(t.category)+' · '+esc(t.status==='done'?'Done':t.status==='todo'?'To do':t.status)+(t.due_date?' · '+esc(day(t.due_date)):'')+'</div></div></div>').join('')+'</div>';}
function isExplore(v){return String(v.category||"").startsWith("Explore:");}
function exploreLink(url,label){try{const u=new URL(url);if(!["https:","http:"].includes(u.protocol))return "";return '<a class="button button-small" target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(label)+' ↗</a>';}catch{return "";}}
function renderExplore(data,editable=false){
 const rows=(data.trip_reminders||[]).filter(isExplore).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
 const regions=[...new Set(rows.map(v=>v.category))];
 return '<div class="section-head"><div><h2>Explore</h2><p>Flexible mornings, afternoons and days. Pick what suits you; no dates are committed. Prices are indicative and opening times may change.</p></div>'+(editable?'<button class="button button-small" data-action="new-explore">+ Idea</button>':'')+'</div>'+
 (regions.length?regions.map(region=>'<details class="explore-region"><summary><strong>'+esc(region.slice(8).trim())+'</strong><span class="pill">'+rows.filter(v=>v.category===region).length+' ideas</span></summary><div class="stack">'+rows.filter(v=>v.category===region).map(v=>{
 const lines=String(v.notes||"").split("\n").filter(Boolean),duration=lines.shift()||"",links=[],items=[];
 for(const line of lines){const m=line.match(/^(.+?) \| (https?:\/\/\S+)$/);if(m)links.push(exploreLink(m[2],m[1]));else items.push(line);}
 return '<details class="panel" style="margin-bottom:8px"><summary style="cursor:pointer"><strong>'+esc(v.title)+'</strong> <span class="pill">'+esc(duration)+'</span></summary><ul style="padding-left:20px;line-height:1.6">'+items.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><div class="saved-card-actions" style="flex-wrap:wrap;gap:8px">'+exploreLink(v.link_url,"Map")+links.join("")+(editable?'<button class="button button-small" data-action="edit-reminder" data-id="'+esc(v.id)+'">Edit</button><button class="button button-small" data-action="plan-explore" data-id="'+esc(v.id)+'">Add to plan</button>':'')+'</div></details>';
 }).join("")+'</div></details>').join(""):'<p>No activity ideas saved yet.</p>');
}

function renderMore(){
 const reminders=[...(state.data.trip_reminders||[])].filter(v=>!isExplore(v)).sort((a,b)=>Number(a.status==='done')-Number(b.status==='done')||(a.sort_order||0)-(b.sort_order||0));
 const saved=reminders.length?'<div class="section-head"><div><h2>Saved for the trip</h2><p>Things to look out for, links and reference photos</p></div></div><div class="saved-grid">'+reminders.map(v=>isPokemonCard(v)?renderPokemonCard(v):'<article class="panel saved-card '+(v.status==='done'?'is-done':'')+'">'+(v.image_data_url?'<div class="saved-image-button"><img class="saved-image" src="'+esc(v.image_data_url)+'" alt="'+esc(v.title)+'"></div>':'')+'<div class="saved-card-body"><div class="saved-card-top"><span class="pill">'+esc(v.category||'General')+'</span></div><h3>'+esc(v.title)+'</h3>'+(v.notes?'<p>'+esc(v.notes)+'</p>':'')+'<div class="saved-card-actions">'+(v.link_url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(v.link_url)+'">Open link ↗</a>':'')+'</div></div></article>').join('')+'</div>':'';
 if(state.tab==='explore')return renderExplore(state.data);if(state.tab==='saved')return saved||'<div class="empty">Nothing saved here yet.</div>';if(state.tab==='decisions')return '<div class="section-head"><h2>Decisions & notes</h2></div><div class="stack">'+state.data.decisions.map(d=>'<article class="panel"><h3>'+esc(d.subject)+'</h3><p>'+esc(d.outcome)+'</p></article>').join('')+'</div>';return renderDirectory(state.data,{publicView:true});
}
function render(){
 const t=state.trip;if(!t)return;const title={home:'Home',plan:'Plan',tasks:'Tasks',packing:'Packing',wallet:'Wallet',more:'More',explore:'Explore',saved:'Saved',decisions:'Decisions'}[state.tab];
 $('#app').className='public-view';$('#app').innerHTML='<div class="layout"><aside class="sidebar"><div class="brand"><span class="brand-mark">✦</span><span>Trip Planner</span></div><nav class="side-nav">'+nav()+'</nav><div class="side-foot"><small>Public read-only view</small></div></aside><main class="main view-'+state.tab+(state.tab==='packing'?' packing-page':'')+'"><div class="topline"><div><p class="eyebrow">'+esc(t.title)+'</p><h1>'+title+'</h1><p class="sub">'+esc(t.destination)+' · '+esc(day(t.start_date))+' – '+esc(day(t.end_date))+'</p></div><button class="icon-button" data-action="refresh" aria-label="Refresh">↻</button></div><div class="public-note">Public read-only trip view</div>'+(state.tab==='home'?renderHome(t,state.data,{today:today(),publicView:true}):state.tab==='plan'?renderPlan(t,{...state.data,tasks:ordinaryTasks(state.data.tasks)},{expandedDay:state.selectedDay,today:today()}):state.tab==='wallet'?renderWallet(t,state.data,{search:state.walletSearch,filter:state.walletFilter,isPublic:true}):state.tab==='tasks'?renderTasks():state.tab==='packing'?renderPacking(state.data.tasks,{publicView:true,ui:state.packingUI??=newPackingUI()}):renderMore())+'</main><nav class="bottom-nav">'+nav()+'</nav></div>';
 if(state.detailKey){const i=buildTripView(t,state.data).details.get(state.detailKey);if(i)$('#item-detail-body').innerHTML=renderItemDetail(i,t);else closeDetail();}
}
function closeDetail(){state.detailKey=null;$('#item-detail').close();$('#item-detail-body').innerHTML='';}
async function load(){
 if(!config.url||!config.publishableKey)throw new Error('Trip service configuration missing.');
 const mod=await import('https://esm.sh/@supabase/supabase-js@2.117.1?bundle'),client=mod.createClient(config.url,config.publishableKey,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await client.from('shared_japan_2026').select('*').single();if(error)throw error;
 state.trip={id:data.id,title:data.title,destination:data.destination,start_date:data.start_date,end_date:data.end_date,timezone:data.timezone||'UTC'};
 state.data={tasks:[],trip_stops:[],activities:[],bookings:[],decisions:[],transport_legs:[],trip_assets:[],trip_reminders:[],...(data.data||{})};render();
}
function fail(error){console.error(error);$('#app').innerHTML='<div class="auth-wrap"><div class="auth-card"><h1>Could not load the trip</h1><p>'+esc(error.message||'Please try again.')+'</p><button class="button" data-action="refresh">Retry</button></div></div>';}
document.addEventListener('click',e=>{
 const dest=e.target.closest('[data-destination]');if(dest){state.tab=routeFor(dest.dataset.destination,true).tab;if(dest.dataset.homeDay)state.selectedDay=dest.dataset.homeDay;render();if(dest.dataset.homeDay)requestAnimationFrame(()=>document.querySelector('[data-plan-day="'+dest.dataset.homeDay+'"][aria-expanded]')?.scrollIntoView({block:'start',behavior:'instant'}));else window.scrollTo({top:0,behavior:'instant'});return;}
 const nav=e.target.closest('[data-tab]');if(nav){state.tab=nav.dataset.tab;render();window.scrollTo({top:0,behavior:'instant'});return;}
 const day=e.target.closest('[data-plan-day]');if(day){state.selectedDay=day.hasAttribute("aria-expanded")&&state.selectedDay===day.dataset.planDay?null:day.dataset.planDay;render();return;}
 const filter=e.target.closest('[data-wallet-filter]');if(filter){state.walletFilter=filter.dataset.walletFilter;render();return;}
 const detail=e.target.closest('[data-detail]');if(detail){const i=buildTripView(state.trip,state.data).details.get(detail.dataset.detail);if(!i)return;state.detailKey=i.key;$('#item-detail-body').innerHTML=renderItemDetail(i,state.trip);if(!$('#item-detail').open)$('#item-detail').showModal();return;}
 const action=e.target.closest('[data-action]');if(action&&packingAction(state.packingUI??=newPackingUI(),action.dataset.action,action,state.data.tasks)){render();return;}if(action?.dataset.action==='close-detail')closeDetail();if(action?.dataset.action==='refresh')load().catch(fail);
});
document.addEventListener('input',e=>{if(e.target.id==='packing-search'){const pos=e.target.selectionStart,ui=state.packingUI??=newPackingUI();ui.query=e.target.value;ui.expanded=null;render();const input=$('#packing-search');input?.focus({preventScroll:true});if(input&&pos!=null)input.setSelectionRange(pos,pos);return;}if(e.target.id==='wallet-search'){const start=e.target.selectionStart;state.walletSearch=e.target.value;render();$('#wallet-search').focus();if(start!=null)$('#wallet-search').setSelectionRange(start,start);}});
$('#item-detail').addEventListener('cancel',()=>{state.detailKey=null;});$('#item-detail').addEventListener('click',e=>{if(e.target===$('#item-detail'))closeDetail();});
load().catch(fail);

bindPokemonCardDetails();
