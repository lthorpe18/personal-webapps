/* Safe, consistent note rendering; stored text is never interpreted as HTML. */
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const noteLines=v=>String(v??'').replace(/\\r\\n|\\n|\r\n?/g,'\n').split('\n');
const labels={location:'📍',where:'📍',experience:'✨',opening:'🕒',hours:'🕒',timing:'🕒',time:'🕒',booking:'🎟️',tickets:'🎟️',cost:'💴',price:'💴',tip:'💡',tips:'💡',transport:'🚆',travel:'🚆',food:'🍴',meal:'🍴',warning:'⚠️',important:'⚠️',remember:'📌',website:'🔗',link:'🔗'};
const emoji=/^\p{Extended_Pictographic}/u;
function inline(s){
 return esc(s).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>');
}
function link(s){
 try{const u=new URL(s);if(!['http:','https:'].includes(u.protocol))return '';return '<a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">Open link ↗</a>';}catch{return '';}
}
export function renderNotes(value,{list=false}={}){
 const lines=noteLines(value),out=[];let bullets=[];
 const flush=()=>{if(bullets.length){out.push('<ul>'+bullets.map(x=>'<li>'+x+'</li>').join('')+'</ul>');bullets=[];}};
 for(let i=0;i<lines.length;i++){
  const raw=lines[i].trim();if(!raw){flush();continue;}
  const bullet=raw.match(/^(?:[•●▪]\s*|[-*]\s+|\d+[.)]\s+)(.+)$/u);
  const s=bullet?bullet[1]:raw;
  const labeled=s.match(/^(\p{Extended_Pictographic}\uFE0F?\s*)?(?:\*\*)?([A-Za-z][A-Za-z /&-]{0,24})(?:\*\*)?:\s*(.+)$/u);
  const url=/^https?:\/\/\S+$/i.test(s)?link(s):'';
  if(url){flush();out.push('<p class="rich-note-link">'+url+'</p>');continue;}
  if(labeled&&(labeled[1]||labels[labeled[2].toLowerCase()])){
   flush();out.push('<p class="rich-note-field"><strong>'+esc(labeled[1]||labels[labeled[2].toLowerCase()]+' ')+esc(labeled[2])+':</strong> '+inline(labeled[3])+'</p>');continue;
  }
  const next=lines[i+1]?.trim()||'';
  if(!bullet&&((emoji.test(s)&&s.length<75&&/^(?:[•●▪]|[-*]\s)/u.test(next))||/^#{1,4}\s+/.test(s)||(/^\*\*[^*]+\*\*$/.test(s)))){
   flush();out.push('<p class="rich-note-heading"><strong>'+inline(s.replace(/^#{1,4}\s+/,'').replace(/^\*\*|\*\*$/g,''))+'</strong></p>');continue;
  }
  if(bullet||list){bullets.push(inline(s));continue;}
  flush();
  const sentences=s.length>180?s.split(/(?<=[.!?])\s+(?=[A-Z\u{1F300}-\u{1FAFF}])/u):[s];
  if(sentences.length>1)out.push('<ul>'+sentences.map(x=>'<li>'+inline(x)+'</li>').join('')+'</ul>');
  else out.push('<p>'+inline(s)+'</p>');
 }
 flush();return out.length?'<div class="rich-notes">'+out.join('')+'</div>':'';
}
