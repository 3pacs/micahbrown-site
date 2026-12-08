const viewNames={home:'Home',music:'Music',live:'Shows',shop:'Shop',about:'About',credits:'Credits'};
const viewElements=[...document.querySelectorAll('[data-view]')];
const records=[...document.querySelectorAll('[data-record]')];
const savedScroll=new Map();let currentKey='';let currentView='';
function readRoute(){
 const parts=location.hash.slice(1).split('/').filter(Boolean);let view=parts[0]||document.body.dataset.initialView||'home';
 if(view==='solo')return {view:'music',tab:'solo',key:'music/solo'};
 if(view==='merch')return {view:'shop',filter:'all',key:'shop'};
 if(view==='story')return {view:'about',key:'about'};
 if(!viewNames[view])view='home';
 const route={view,key:parts.join('/')||view};
 if(view==='music'){
  route.tab=parts[1]==='collabs'?'videos':(['solo','iration','videos'].includes(parts[1])?parts[1]:'solo');
  if(parts[1]==='record'&&records.some(r=>r.dataset.record===parts[2])){route.record=parts[2];route.tab=records.find(r=>r.dataset.record===parts[2]).dataset.group||'solo'}
 }
 if(view==='shop')route.filter=['tees','hoodies','hats'].includes(parts[1])?parts[1]:'all';
 return route;
}
function renderRoute(initial=false){
 const route=readRoute();if(currentKey)savedScroll.set(currentKey,window.scrollY);
 const changed=currentView!==route.view;
 viewElements.forEach(el=>el.hidden=el.dataset.view!==route.view);
 document.querySelectorAll('[data-nav]').forEach(link=>{const active=link.dataset.nav===route.view;if(active)link.setAttribute('aria-current','page');else if(route.view==='credits'&&link.dataset.nav==='about'&&link.closest('.app-nav'))link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
 if(route.view==='music'){
  document.querySelector('.music-overview').hidden=!!route.record;
  document.querySelector('.music-tabs').hidden=!!route.record;
  records.forEach(el=>el.hidden=el.dataset.record!==route.record);
  document.querySelectorAll('[role=tabpanel]').forEach(panel=>panel.hidden=panel.id!=='panel-'+route.tab);
  document.querySelectorAll('[role=tab]').forEach(tab=>{const active=tab.id==='tab-'+route.tab;tab.setAttribute('aria-selected',active);tab.tabIndex=active?0:-1});
 }
 if(route.view==='shop'){
  let count=0;document.querySelectorAll('.mcard').forEach(card=>{card.hidden=route.filter!=='all'&&card.dataset.category!==route.filter;if(!card.hidden)count++});
  document.querySelectorAll('[data-filter]').forEach(filter=>filter.setAttribute('aria-pressed',filter.dataset.filter===route.filter));
  document.getElementById('shop-count').textContent=count+(count===1?' item':' items');
 }
 const activeListen=document.querySelector('.listen-dialog[open]');if(activeListen&&currentKey!==route.key){activeListen.close();activeListen.querySelector('.spotify-dialog-player').replaceChildren()}
 renderSpotifyRecord(route);
 document.title=(route.record?document.querySelector('[data-record="'+route.record+'"] h2').textContent:viewNames[route.view])+' — Micah Brown';
 document.getElementById('route-status').textContent=route.record?document.querySelector('[data-record="'+route.record+'"] h2').textContent:viewNames[route.view];
 window.scrollTo({top:savedScroll.get(route.key)||0,behavior:'instant'});
 if(!initial&&(changed||route.record)){const heading=route.record?document.querySelector('[data-record="'+route.record+'"] h2'):document.querySelector('[data-view="'+route.view+'"] h1');heading.focus({preventScroll:true})}
 currentKey=route.key;currentView=route.view;
}
function spotifyFrame(uri,title){
 const frame=document.createElement('iframe');frame.className='spotify-embed';frame.src='https://open.spotify.com/embed/'+uri+'?utm_source=generator&theme=0';frame.title=title+' — Spotify player';frame.width='100%';frame.height=uri.startsWith('track/')?'152':'352';frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';return frame;
}
function renderSpotifyRecord(route){
 document.querySelectorAll('.spotify-record').forEach(box=>{const active=route.view==='music'&&route.record===box.dataset.recordSlug;if(!active)box.replaceChildren();else if(!box.firstChild)box.append(spotifyFrame(box.dataset.spotify,box.dataset.title))});
}
document.querySelectorAll('[role=tab]').forEach(tab=>tab.addEventListener('keydown',event=>{
 const tabs=[...document.querySelectorAll('[role=tab]')];let next;
 if(event.key==='ArrowRight')next=(tabs.indexOf(tab)+1)%tabs.length;
 if(event.key==='ArrowLeft')next=(tabs.indexOf(tab)+tabs.length-1)%tabs.length;
 if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;
 if(next===undefined)return;event.preventDefault();tabs[next].focus();location.hash=tabs[next].getAttribute('href');
}));
document.querySelectorAll('[data-filter]').forEach(filter=>filter.addEventListener('keydown',event=>{if(event.key===' '){event.preventDefault();location.hash=filter.getAttribute('href')}}));
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();document.querySelector('[data-view]:not([hidden]) h1').focus()});
window.addEventListener('hashchange',()=>renderRoute());
if('scrollRestoration' in history)history.scrollRestoration='manual';
renderRoute(true);
const recordsDialog=document.querySelector('.records-dialog');
document.querySelector('[data-open-records]').addEventListener('click',()=>recordsDialog.showModal());
document.querySelector('[data-close-records]').addEventListener('click',()=>recordsDialog.close());
recordsDialog.addEventListener('click',event=>{if(event.target===recordsDialog)recordsDialog.close()});
recordsDialog.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>recordsDialog.close()));

document.querySelector('[data-read-story]').addEventListener('click',()=>{const story=document.getElementById('profile-story');story.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});story.focus({preventScroll:true})});
const merchDialog=document.querySelector('.merch-dialog');
document.querySelectorAll('[data-design]').forEach(button=>button.addEventListener('click',()=>{merchDialog.querySelector('h2').textContent=button.dataset.designTitle;const image=merchDialog.querySelector('.merch-proof');image.src='assets/'+button.dataset.design+'.webp';image.alt=button.dataset.designTitle+' with the original stacked white logo';merchDialog.showModal()}));
document.querySelector('[data-close-merch]').addEventListener('click',()=>merchDialog.close());
merchDialog.addEventListener('click',event=>{if(event.target===merchDialog)merchDialog.close()});

const listenDialog=document.querySelector('.listen-dialog');
function closeSpotify(){listenDialog.close();listenDialog.querySelector('.spotify-dialog-player').replaceChildren()}
document.querySelectorAll('[data-listen]').forEach(link=>link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();const uri=link.dataset.listen;listenDialog.querySelector('h2').textContent=link.dataset.listenTitle;listenDialog.querySelector('.spotify-open').href='https://open.spotify.com/'+uri;listenDialog.querySelector('.spotify-dialog-player').replaceChildren(spotifyFrame(uri,link.dataset.listenTitle));listenDialog.showModal()}));
document.querySelector('[data-close-listen]').addEventListener('click',closeSpotify);
listenDialog.addEventListener('click',event=>{if(event.target===listenDialog)closeSpotify()});
listenDialog.addEventListener('close',()=>listenDialog.querySelector('.spotify-dialog-player').replaceChildren());

// Search opens matching artist groups; clearing restores the previous choices.
const creditsSearch=document.getElementById('credits-search');
function creditSearchText(value){return value.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
let creditOpenState=null;
creditsSearch.addEventListener('input',()=>{
 const query=creditSearchText(creditsSearch.value);
 const groups=[...document.querySelectorAll('[data-credit-artist]')];
 if(query&&!creditOpenState)creditOpenState=new Map(groups.map(group=>[group,group.open]));
 let matches=0;
 groups.forEach(group=>{
  let count=0;
  group.querySelectorAll('[data-credit-search]').forEach(row=>{const haystack=creditSearchText(row.dataset.creditSearch);const match=!query||query.split(' ').every(word=>haystack.includes(word));row.hidden=!match;if(match)count++});
  group.hidden=count===0;
  if(query)group.open=count>0;else if(creditOpenState)group.open=creditOpenState.get(group)||false;
  matches+=count;
 });
 document.querySelectorAll('[data-credit-section]').forEach(section=>section.hidden=![...section.querySelectorAll('[data-credit-artist]')].some(group=>!group.hidden));
 document.getElementById('credits-empty').hidden=matches!==0;
 document.getElementById('credits-status').textContent=query?(matches+' matching '+(matches===1?'credit':'credits')):'';
 if(!query)creditOpenState=null;
});
