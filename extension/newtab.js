// TabWise — with drag-to-reorder

const EMOJIS=['📁','🚀','💡','📊','🎯','💼','🔧','📝','🌐','🎨','📚','💬','🔗','⚡','🌟','🎵','🏆','🔥','💎','🌈','🛠','🧪','🗂','📌'];
const SP_COLS=['#7c5cfc','#2dd4bf','#fbbf24','#f472b6','#60a5fa','#fb923c','#34d399','#f87171'];
const CD_COLS=['#7c5cfc','#2dd4bf','#fbbf24','#f472b6','#60a5fa','#fb923c','#34d399','#f87171','#a78bfa','#38bdf8'];

let D={
  spaces:[{id:'s1',name:'Work',color:'#7c5cfc'},{id:'s2',name:'Personal',color:'#2dd4bf'}],
  collections:[
    {id:'c1',spaceId:'s1',emoji:'🚀',name:'Project Alpha',color:'#7c5cfc',order:0,
     links:[{id:'l1',url:'https://docs.google.com',title:'Google Docs'},{id:'l2',url:'https://jira.atlassian.com',title:'Jira Board'},{id:'l3',url:'https://figma.com',title:'Figma'},{id:'l4',url:'https://github.com',title:'GitHub'}]},
    {id:'c2',spaceId:'s1',emoji:'📊',name:'Analytics',color:'#2dd4bf',order:1,
     links:[{id:'l5',url:'https://analytics.google.com',title:'Google Analytics'},{id:'l6',url:'https://mixpanel.com',title:'Mixpanel'}]},
    {id:'c3',spaceId:'s1',emoji:'💬',name:'Team Comms',color:'#f472b6',order:2,
     links:[{id:'l8',url:'https://slack.com',title:'Slack'},{id:'l9',url:'https://notion.so',title:'Notion'},{id:'l10',url:'https://linear.app',title:'Linear'}]},
    {id:'c4',spaceId:'s2',emoji:'📚',name:'Learning',color:'#fbbf24',order:0,
     links:[{id:'l11',url:'https://youtube.com',title:'YouTube'},{id:'l12',url:'https://udemy.com',title:'Udemy'}]},
  ],
  activeSpaceId:'s1', theme:'dark', rpOpen:true,
};

let editColId=null, addLinkColId=null;
let selEmoji=EMOJIS[0], selSpaceCol=SP_COLS[0], selCardCol=CD_COLS[0];
let q='';
let dragSrcId=null;

function save(){chrome.storage.local.set({tabwiseData:D});}
function load(cb){chrome.storage.local.get('tabwiseData',function(r){if(r&&r.tabwiseData)D=r.tabwiseData;cb();});}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,5);}
function fav(url){try{return'https://www.google.com/s2/favicons?domain='+new URL(url).hostname+'&sz=32';}catch(e){return null;}}
function show(id){document.getElementById(id).classList.remove('hidden');}
function hide(id){document.getElementById(id).classList.add('hidden');}

// ── THEME ────────────────────────────────────────────────────────────────────
function applyTheme(t){
  document.documentElement.setAttribute('data-theme',t);
  document.querySelectorAll('.theme-opt').forEach(function(el){
    el.classList.toggle('active',el.dataset.t===t);
  });
}
document.getElementById('theme-toggle').addEventListener('click',function(e){
  var opt=e.target.closest('.theme-opt');if(!opt)return;
  D.theme=opt.dataset.t;save();applyTheme(D.theme);
});

// ── SIDEBAR ──────────────────────────────────────────────────────────────────
function renderSidebar(){
  var el=document.getElementById('space-list');el.innerHTML='';
  D.spaces.forEach(function(sp){
    var n=D.collections.filter(function(c){return c.spaceId===sp.id;}).length;
    var d=document.createElement('div');d.className='space-btn'+(sp.id===D.activeSpaceId?' active':'');
    var pill=document.createElement('span');pill.className='s-pill';pill.style.background=sp.color;
    var nm=document.createElement('span');nm.className='s-name';nm.textContent=sp.name;
    var ct=document.createElement('span');ct.className='s-count';ct.textContent=n;
    d.appendChild(pill);d.appendChild(nm);d.appendChild(ct);
    d.addEventListener('click',function(){D.activeSpaceId=sp.id;save();render();});
    el.appendChild(d);
  });
}

// ── GRID + DRAG TO REORDER ────────────────────────────────────────────────────
function getCols(){
  var cols=D.collections
    .filter(function(c){return c.spaceId===D.activeSpaceId;})
    .sort(function(a,b){return (a.order||0)-(b.order||0);});
  if(!q)return cols;
  return cols.filter(function(c){
    if(c.name.toLowerCase().indexOf(q)!==-1)return true;
    return c.links.some(function(l){return l.title.toLowerCase().indexOf(q)!==-1||l.url.toLowerCase().indexOf(q)!==-1;});
  }).map(function(c){
    return Object.assign({},c,{links:c.links.filter(function(l){
      return l.title.toLowerCase().indexOf(q)!==-1||l.url.toLowerCase().indexOf(q)!==-1||c.name.toLowerCase().indexOf(q)!==-1;
    })});
  });
}

function mkFavEl(url,cls){
  var fv=fav(url);
  if(!fv){var p=document.createElement('span');p.className=cls+'-ph';p.textContent='🔗';return p;}
  var img=document.createElement('img');img.className=cls;img.src=fv;
  var p=document.createElement('span');p.className=cls+'-ph';p.style.display='none';p.textContent='🔗';
  img.onerror=function(){img.style.display='none';p.style.display='flex';};
  var f=document.createDocumentFragment();f.appendChild(img);f.appendChild(p);return f;
}

function renderGrid(){
  var grid=document.getElementById('grid');grid.innerHTML='';
  var cols=getCols();
  var sp=D.spaces.find(function(s){return s.id===D.activeSpaceId;});
  document.getElementById('page-title').textContent=sp?sp.name:'';
  var badge=document.getElementById('col-badge');
  badge.textContent=cols.length?cols.length+(cols.length===1?' collection':' collections'):'';

  if(!cols.length&&!q){
    var e=document.createElement('div');e.className='empty-state';
    e.innerHTML='<div class="empty-icon">📭</div><div class="empty-title">No collections yet</div><div class="empty-sub">Save your open tabs or create a new collection</div>';
    grid.appendChild(e);
  }

  cols.forEach(function(col,i){
    var card=document.createElement('div');
    card.className='card';card.dataset.id=col.id;
    card.style.setProperty('--cc',col.color||CD_COLS[i%CD_COLS.length]);
    card.style.animationDelay=(i*0.05)+'s';
    card.draggable=true;

    // stripe
    var stripe=document.createElement('div');stripe.className='card-stripe';card.appendChild(stripe);

    // drag handle
    var dh=document.createElement('div');dh.className='card-drag';dh.textContent='⠿⠿';dh.title='Drag to reorder';card.appendChild(dh);

    // header
    var head=document.createElement('div');head.className='card-head';
    var hl=document.createElement('div');hl.className='card-head-left';
    var icon=document.createElement('div');icon.className='card-icon';icon.textContent=col.emoji;
    var info=document.createElement('div');info.style.minWidth='0';
    var nm=document.createElement('div');nm.className='card-name';nm.textContent=col.name;
    var sub=document.createElement('div');sub.className='card-sub';sub.textContent=col.links.length+' link'+(col.links.length!==1?'s':'');
    info.appendChild(nm);info.appendChild(sub);
    hl.appendChild(icon);hl.appendChild(info);

    var btns=document.createElement('div');btns.className='card-btns';
    function mkb(ic,cls,act){var b=document.createElement('button');b.className='cbtn'+(cls?' '+cls:'');b.textContent=ic;b.dataset.action=act;b.dataset.id=col.id;return b;}
    btns.appendChild(mkb('＋','','add-link'));
    btns.appendChild(mkb('✎','','edit'));
    btns.appendChild(mkb('🗑','del','del'));
    head.appendChild(hl);head.appendChild(btns);card.appendChild(head);

    // links
    var MAX=4,ll=document.createElement('div');ll.className='link-list';
    col.links.slice(0,MAX).forEach(function(lk){
      var a=document.createElement('a');a.className='lnk';
      a.href=lk.url;a.target='_blank';a.rel='noopener';
      a.dataset.linkId=lk.id;a.dataset.colId=col.id;
      a.appendChild(mkFavEl(lk.url,'lnk-fav'));
      var t=document.createElement('span');t.className='lnk-title';t.textContent=lk.title||lk.url;
      var d=document.createElement('button');d.className='lnk-del';d.textContent='✕';d.dataset.linkId=lk.id;d.dataset.colId=col.id;
      a.appendChild(t);a.appendChild(d);ll.appendChild(a);
    });
    var ex=col.links.length-MAX;
    if(ex>0){var m=document.createElement('div');m.className='more-btn';m.textContent='+'+ex+' more';ll.appendChild(m);}
    card.appendChild(ll);

    // drag events
    card.addEventListener('dragstart',function(e){
      dragSrcId=col.id;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed='move';
      e.dataTransfer.setData('text/plain',col.id);
    });
    card.addEventListener('dragend',function(){card.classList.remove('dragging');document.querySelectorAll('.card').forEach(function(c){c.classList.remove('drag-over');});});
    card.addEventListener('dragover',function(e){
      e.preventDefault();e.dataTransfer.dropEffect='move';
      if(dragSrcId!==col.id)card.classList.add('drag-over');
    });
    card.addEventListener('dragleave',function(){card.classList.remove('drag-over');});
    card.addEventListener('drop',function(e){
      e.preventDefault();card.classList.remove('drag-over');
      if(dragSrcId===col.id)return;
      // swap order values
      var srcCol=D.collections.find(function(c){return c.id===dragSrcId;});
      var tgtCol=D.collections.find(function(c){return c.id===col.id;});
      if(srcCol&&tgtCol){
        var tmp=srcCol.order||0;
        srcCol.order=tgtCol.order||0;
        tgtCol.order=tmp;
        save();renderGrid();
      }
    });

    grid.appendChild(card);
  });

  // add card
  var ac=document.createElement('div');ac.className='add-card';
  var ai=document.createElement('div');ai.className='add-card-icon';ai.textContent='＋';
  var al=document.createElement('div');al.className='add-card-label';al.textContent='New collection';
  ac.appendChild(ai);ac.appendChild(al);
  ac.addEventListener('click',openNewColModal);
  grid.appendChild(ac);

  // single event delegation
  var ng=grid.cloneNode(true);
  grid.parentNode.replaceChild(ng,grid);
  ng.querySelector('.add-card').addEventListener('click',openNewColModal);
  ng.addEventListener('click',handleGridClick);

  // reattach drag listeners (cloneNode removes them)
  ng.querySelectorAll('.card[draggable]').forEach(function(card){
    var cid=card.dataset.id;
    card.addEventListener('dragstart',function(e){dragSrcId=cid;card.classList.add('dragging');e.dataTransfer.effectAllowed='move';});
    card.addEventListener('dragend',function(){card.classList.remove('dragging');document.querySelectorAll('.card').forEach(function(c){c.classList.remove('drag-over');});});
    card.addEventListener('dragover',function(e){e.preventDefault();if(dragSrcId!==cid)card.classList.add('drag-over');});
    card.addEventListener('dragleave',function(){card.classList.remove('drag-over');});
    card.addEventListener('drop',function(e){
      e.preventDefault();card.classList.remove('drag-over');
      if(dragSrcId===cid)return;
      var srcCol=D.collections.find(function(c){return c.id===dragSrcId;});
      var tgtCol=D.collections.find(function(c){return c.id===cid;});
      if(srcCol&&tgtCol){var tmp=srcCol.order||0;srcCol.order=tgtCol.order||0;tgtCol.order=tmp;save();renderGrid();}
    });
  });
}

function handleGridClick(e){
  var ab=e.target.closest('[data-action]');
  if(ab){
    e.stopPropagation();
    var a=ab.dataset.action,id=ab.dataset.id;
    if(a==='add-link'){openAddLinkModal(id);return;}
    if(a==='edit'){openEditColModal(id);return;}
    if(a==='del'){
      var cn=(D.collections.find(function(c){return c.id===id;})||{}).name||'this';
      if(confirm('Delete "'+cn+'"?')){D.collections=D.collections.filter(function(c){return c.id!==id;});save();render();}
      return;
    }
  }
  var db=e.target.closest('.lnk-del');
  if(db){
    e.preventDefault();e.stopPropagation();
    var col=D.collections.find(function(c){return c.id===db.dataset.colId;});
    if(col){col.links=col.links.filter(function(l){return l.id!==db.dataset.linkId;});save();render();}
  }
}

function render(){renderSidebar();renderGrid();}

// ── RIGHT PANEL ──────────────────────────────────────────────────────────────
function renderPanel(){
  var panel=document.getElementById('tab-panel');
  var fab=document.getElementById('tp-open');
  if(D.rpOpen){panel.classList.remove('closed');fab.classList.add('hidden');}
  else{panel.classList.add('closed');fab.classList.remove('hidden');return;}
  var body=document.getElementById('tp-body');body.innerHTML='';

  chrome.tabs.query({},function(tabs){
    var wins={},order=[];
    tabs.forEach(function(tab){
      if(!tab.url||/^(chrome|edge|about|chrome-extension):/.test(tab.url))return;
      if(!wins[tab.windowId]){wins[tab.windowId]=[];order.push(tab.windowId);}
      wins[tab.windowId].push(tab);
    });
    if(!order.length){body.innerHTML='<div style="padding:14px;font-size:12px;font-weight:600;color:var(--text3)">No open tabs</div>';return;}

    var sa=document.createElement('button');sa.className='tp-save-all';
    sa.textContent='💾 Save all tabs to collection';
    sa.addEventListener('click',function(){document.getElementById('save-tabs-btn').click();});
    body.appendChild(sa);

    order.forEach(function(wid,wi){
      var wt=wins[wid];
      if(wi>0){var sep=document.createElement('div');sep.className='tp-sep';body.appendChild(sep);}
      var wh=document.createElement('div');wh.className='tp-win-head';
      var wl=document.createElement('span');wl.className='tp-win-label';wl.textContent='Window '+(wi+1)+' · '+wt.length;
      var ws=document.createElement('button');ws.className='tp-win-save';ws.textContent='Save all';
      ws.addEventListener('click',function(){
        var id=uid();
        D.collections.push({id:id,spaceId:D.activeSpaceId,emoji:'📌',name:'Window '+(wi+1),color:CD_COLS[D.collections.length%CD_COLS.length],order:D.collections.length,links:wt.map(function(t){return{id:uid(),url:t.url,title:t.title||t.url};})});
        save();render();
      });
      wh.appendChild(wl);wh.appendChild(ws);body.appendChild(wh);
      wt.forEach(function(tab){
        var tr=document.createElement('div');tr.className='tp-tab';
        tr.appendChild(mkFavEl(tab.url,'tp-fav'));
        var tt=document.createElement('span');tt.className='tp-tab-title';tt.textContent=tab.title||tab.url;tt.title=tab.url;
        var cb=document.createElement('button');cb.className='tp-tab-close';cb.textContent='✕';
        cb.addEventListener('click',function(e){
          e.stopPropagation();
          chrome.tabs.remove(tab.id,function(){tr.style.transition='all 0.2s';tr.style.opacity='0';tr.style.maxHeight='0';tr.style.overflow='hidden';setTimeout(function(){tr.remove();},220);});
        });
        tr.appendChild(tt);tr.appendChild(cb);
        tr.addEventListener('click',function(){chrome.tabs.update(tab.id,{active:true});chrome.windows.update(tab.windowId,{focused:true});});
        body.appendChild(tr);
      });
    });
  });
}

document.getElementById('tp-close').addEventListener('click',function(){D.rpOpen=false;save();renderPanel();});
document.getElementById('tp-open').addEventListener('click',function(){D.rpOpen=true;save();renderPanel();});

// ── PICKERS ──────────────────────────────────────────────────────────────────
function buildEmojis(){
  var r=document.getElementById('emoji-row');r.innerHTML='';
  EMOJIS.forEach(function(e){
    var s=document.createElement('span');s.className='ep'+(e===selEmoji?' sel':'');s.textContent=e;
    s.addEventListener('click',function(){selEmoji=e;document.querySelectorAll('.ep').forEach(function(x){x.classList.remove('sel');});s.classList.add('sel');});
    r.appendChild(s);
  });
}
function buildSwatches(arr,cur,rowId,setter){
  var r=document.getElementById(rowId);r.innerHTML='';
  arr.forEach(function(c){
    var s=document.createElement('span');s.className='sw'+(c===cur?' sel':'');s.style.background=c;
    s.addEventListener('click',function(){setter(c);document.querySelectorAll('#'+rowId+' .sw').forEach(function(x){x.classList.remove('sel');});s.classList.add('sel');});
    r.appendChild(s);
  });
}

// ── MODALS ───────────────────────────────────────────────────────────────────
function openNewColModal(){
  editColId=null;selEmoji=EMOJIS[0];selCardCol=CD_COLS[0];
  document.getElementById('col-modal-title').textContent='New Collection';
  document.getElementById('col-name').value='';
  buildEmojis();buildSwatches(CD_COLS,selCardCol,'card-color-row',function(c){selCardCol=c;});
  show('col-modal');document.getElementById('col-name').focus();
}
function openEditColModal(id){
  var col=D.collections.find(function(c){return c.id===id;});if(!col)return;
  editColId=id;selEmoji=col.emoji;selCardCol=col.color||CD_COLS[0];
  document.getElementById('col-modal-title').textContent='Edit Collection';
  document.getElementById('col-name').value=col.name;
  buildEmojis();buildSwatches(CD_COLS,selCardCol,'card-color-row',function(c){selCardCol=c;});
  show('col-modal');document.getElementById('col-name').focus();
}
document.getElementById('col-cancel').addEventListener('click',function(){hide('col-modal');});
document.getElementById('col-save').addEventListener('click',function(){
  var nm=document.getElementById('col-name').value.trim();if(!nm)return;
  if(editColId){var c=D.collections.find(function(x){return x.id===editColId;});if(c){c.name=nm;c.emoji=selEmoji;c.color=selCardCol;}}
  else{var maxOrd=D.collections.filter(function(c){return c.spaceId===D.activeSpaceId;}).reduce(function(m,c){return Math.max(m,c.order||0);},0);D.collections.push({id:uid(),spaceId:D.activeSpaceId,emoji:selEmoji,name:nm,color:selCardCol,order:maxOrd+1,links:[]});}
  save();render();hide('col-modal');
});

function openAddLinkModal(cid){addLinkColId=cid;document.getElementById('link-url').value='';document.getElementById('link-title').value='';show('link-modal');document.getElementById('link-url').focus();}
document.getElementById('link-cancel').addEventListener('click',function(){hide('link-modal');});
document.getElementById('link-save').addEventListener('click',function(){
  var url=document.getElementById('link-url').value.trim();if(!url)return;
  if(!/^https?:\/\//.test(url))url='https://'+url;
  var ttl=document.getElementById('link-title').value.trim();
  var host='';try{host=new URL(url).hostname;}catch(e){host=url;}
  var col=D.collections.find(function(c){return c.id===addLinkColId;});
  if(col){col.links.push({id:uid(),url:url,title:ttl||host});save();render();}
  hide('link-modal');
});

document.getElementById('save-tabs-btn').addEventListener('click',function(){
  var tl=document.getElementById('tab-list');tl.innerHTML='';
  var sel=document.getElementById('tabs-col-sel');sel.innerHTML='';
  var spc=D.collections.filter(function(c){return c.spaceId===D.activeSpaceId;});
  if(!spc.length){var o=document.createElement('option');o.value='';o.textContent='— create new below —';sel.appendChild(o);}
  else{spc.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.emoji+' '+c.name;sel.appendChild(o);});var on=document.createElement('option');on.value='__new__';on.textContent='＋ Create new';sel.appendChild(on);}
  chrome.tabs.query({currentWindow:true},function(tabs){
    tabs.forEach(function(tab){
      if(!tab.url||/^(chrome|edge|about|chrome-extension):/.test(tab.url))return;
      var item=document.createElement('label');item.className='titem';
      var cb=document.createElement('input');cb.type='checkbox';cb.checked=true;cb.value=tab.url;cb.dataset.title=tab.title||tab.url;
      var info=document.createElement('span');info.style.overflow='hidden';info.style.minWidth='0';
      var td=document.createElement('div');td.className='ttitle';td.textContent=tab.title||tab.url;
      var tu=document.createElement('div');tu.className='turl';tu.textContent=tab.url;
      info.appendChild(td);info.appendChild(tu);item.appendChild(cb);item.appendChild(info);tl.appendChild(item);
    });
    show('tabs-modal');
  });
});
document.getElementById('tabs-cancel').addEventListener('click',function(){hide('tabs-modal');});
document.getElementById('tabs-save').addEventListener('click',function(){
  var checks=document.querySelectorAll('#tab-list input:checked');
  var nn=document.getElementById('tabs-new-col').value.trim();
  var tid=document.getElementById('tabs-col-sel').value;
  var cid;
  if(nn){cid=uid();D.collections.push({id:cid,spaceId:D.activeSpaceId,emoji:'📌',name:nn,color:CD_COLS[D.collections.length%CD_COLS.length],order:D.collections.length,links:[]});}
  else if(tid&&tid!=='__new__'){cid=tid;}
  else{cid=uid();D.collections.push({id:cid,spaceId:D.activeSpaceId,emoji:'📌',name:'Saved Tabs',color:CD_COLS[0],order:D.collections.length,links:[]});}
  var col=D.collections.find(function(c){return c.id===cid;});
  if(col)checks.forEach(function(ch){col.links.push({id:uid(),url:ch.value,title:ch.dataset.title});});
  save();render();hide('tabs-modal');document.getElementById('tabs-new-col').value='';
});

document.getElementById('add-space-btn').addEventListener('click',function(){
  selSpaceCol=SP_COLS[0];document.getElementById('space-name').value='';
  buildSwatches(SP_COLS,selSpaceCol,'swatch-row',function(c){selSpaceCol=c;});
  show('space-modal');document.getElementById('space-name').focus();
});
document.getElementById('space-cancel').addEventListener('click',function(){hide('space-modal');});
document.getElementById('space-save').addEventListener('click',function(){
  var nm=document.getElementById('space-name').value.trim();if(!nm)return;
  var sp={id:uid(),name:nm,color:selSpaceCol};
  D.spaces.push(sp);D.activeSpaceId=sp.id;save();render();hide('space-modal');
});

document.getElementById('search-input').addEventListener('input',function(e){q=e.target.value.toLowerCase().trim();renderGrid();});
document.querySelectorAll('.overlay').forEach(function(ov){ov.addEventListener('click',function(e){if(e.target===ov)ov.classList.add('hidden');});});
document.getElementById('col-name').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('col-save').click();});
document.getElementById('link-url').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('link-title').focus();});
document.getElementById('link-title').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('link-save').click();});
document.getElementById('space-name').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('space-save').click();});

// ── INIT ─────────────────────────────────────────────────────────────────────
load(function(){
  if(!D.activeSpaceId&&D.spaces.length)D.activeSpaceId=D.spaces[0].id;
  if(D.rpOpen===undefined)D.rpOpen=true;
  if(D.todoPanelOpen===undefined)D.todoPanelOpen=true;
  if(D.theme===undefined)D.theme='dark';
  D.collections.forEach(function(c,i){if(c.order===undefined)c.order=i;});
  applyTheme(D.theme);
  render();
  renderPanel();
  // init todo panel state
  var tp=document.getElementById('todo-panel');
  var tf=document.getElementById('todo-open-fab');
  if(D.todoPanelOpen){tp.classList.remove('closed');tf.classList.add('hidden');}
  else{tp.classList.add('closed');tf.classList.remove('hidden');}
  // load todos then render
  loadTodos(function(){
    seedTodosIfEmpty();
    renderTodos();
  });
});

// ════════════════════════════════════════
// TODO PANEL
// ════════════════════════════════════════

var TODO_KEY = 'tabwiseTodos';
var todos = [];
var activeFilter = 'all';
var selectedTag = 'work';
var filterBarOpen = false;

function saveTodos() {
  chrome.storage.local.set({ tabwiseTodos: todos });
}
function loadTodos(cb) {
  chrome.storage.local.get('tabwiseTodos', function(r) {
    if (r && r.tabwiseTodos) todos = r.tabwiseTodos;
    cb();
  });
}

function todaySections() {
  var today = new Date(); today.setHours(0,0,0,0);
  var week = new Date(today); week.setDate(week.getDate() + 7);
  var sections = { today: [], week: [], later: [] };
  todos.forEach(function(t) {
    var d = t.dueDate ? new Date(t.dueDate) : null;
    if (!d || d <= today) sections.today.push(t);
    else if (d <= week) sections.week.push(t);
    else sections.later.push(t);
  });
  return sections;
}

function filteredTodos(list) {
  if (activeFilter === 'all') return list;
  return list.filter(function(t) { return t.tag === activeFilter; });
}

function renderTodos() {
  var body = document.getElementById('todo-body');
  body.innerHTML = '';

  var allVisible = filteredTodos(todos);
  var pending = allVisible.filter(function(t) { return !t.done; }).length;
  var countEl = document.getElementById('todo-count');
  countEl.textContent = pending > 0 ? pending : '';
  countEl.style.display = pending > 0 ? 'inline' : 'none';

  if (!todos.length) {
    var em = document.createElement('div'); em.className = 'todo-empty';
    em.innerHTML = '<div class="todo-empty-ico">✅</div><div class="todo-empty-txt">No tasks yet.<br>Add one below!</div>';
    body.appendChild(em); return;
  }

  var sections = todaySections();
  var groups = [
    { label: 'Today', items: filteredTodos(sections.today) },
    { label: 'This week', items: filteredTodos(sections.week) },
    { label: 'Later', items: filteredTodos(sections.later) },
  ];

  var anyShown = false;
  groups.forEach(function(g) {
    if (!g.items.length) return;
    anyShown = true;
    var lbl = document.createElement('div'); lbl.className = 'todo-section-label';
    lbl.textContent = g.label; body.appendChild(lbl);

    g.items.forEach(function(todo) {
      var row = document.createElement('div'); row.className = 'todo-item';

      var chk = document.createElement('div');
      chk.className = 'todo-check' + (todo.done ? ' done' : '');
      chk.addEventListener('click', function(e) {
        e.stopPropagation();
        todo.done = !todo.done;
        saveTodos(); renderTodos();
      });

      var right = document.createElement('div'); right.className = 'todo-right';
      var txt = document.createElement('div');
      txt.className = 'todo-text' + (todo.done ? ' done' : '');
      txt.textContent = todo.text;

      right.appendChild(txt);

      if (todo.tag && todo.tag !== 'none') {
        var meta = document.createElement('div'); meta.className = 'todo-meta';
        var badge = document.createElement('span');
        badge.className = 'todo-tag-badge tag-' + todo.tag;
        badge.textContent = todo.tag.charAt(0).toUpperCase() + todo.tag.slice(1);
        meta.appendChild(badge); right.appendChild(meta);
      }

      var del = document.createElement('button'); del.className = 'todo-del'; del.textContent = '✕';
      del.addEventListener('click', function(e) {
        e.stopPropagation();
        todos = todos.filter(function(t) { return t.id !== todo.id; });
        saveTodos(); renderTodos();
      });

      row.appendChild(chk); row.appendChild(right); row.appendChild(del);
      body.appendChild(row);
    });
  });

  if (!anyShown) {
    var em2 = document.createElement('div'); em2.className = 'todo-empty';
    em2.innerHTML = '<div class="todo-empty-ico">🔍</div><div class="todo-empty-txt">No tasks match this filter.</div>';
    body.appendChild(em2);
  }
}

// add task
function addTodo() {
  var inp = document.getElementById('todo-inp');
  var text = inp.value.trim(); if (!text) return;
  todos.unshift({ id: Date.now().toString(36), text: text, tag: selectedTag, done: false, dueDate: null });
  saveTodos(); renderTodos();
  inp.value = ''; inp.focus();
}

document.getElementById('todo-add-btn').addEventListener('click', addTodo);
document.getElementById('todo-inp').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') addTodo();
});

// tag selection
document.querySelectorAll('.tag-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    selectedTag = btn.dataset.tag;
    document.querySelectorAll('.tag-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
  });
});

// filter bar toggle
document.getElementById('todo-filter-btn').addEventListener('click', function() {
  filterBarOpen = !filterBarOpen;
  var bar = document.getElementById('todo-filter-bar');
  bar.classList.toggle('hidden', !filterBarOpen);
});

// filter chips
document.querySelectorAll('.filter-chip').forEach(function(chip) {
  chip.addEventListener('click', function() {
    activeFilter = chip.dataset.filter;
    document.querySelectorAll('.filter-chip').forEach(function(c) { c.classList.remove('active'); });
    chip.classList.add('active');
    renderTodos();
  });
});

// todo panel open/close
function setTodoPanelOpen(open) {
  D.todoPanelOpen = open; save();
  var panel = document.getElementById('todo-panel');
  var fab = document.getElementById('todo-open-fab');
  if (open) { panel.classList.remove('closed'); fab.classList.add('hidden'); }
  else { panel.classList.add('closed'); fab.classList.remove('hidden'); }
}
document.getElementById('todo-panel-close').addEventListener('click', function() { setTodoPanelOpen(false); });
document.getElementById('todo-open-fab').addEventListener('click', function() { setTodoPanelOpen(true); });

// ── seed sample todos on first run ───────────────────────────────────────────
function seedTodosIfEmpty() {
  if (todos.length) return;
  todos = [
    { id: 'seed1', text: 'Review Figma designs',        tag: 'work',     done: true,  dueDate: null },
    { id: 'seed2', text: 'Push staging deploy',          tag: 'urgent',   done: false, dueDate: null },
    { id: 'seed3', text: 'Reply to client email',        tag: 'work',     done: false, dueDate: null },
    { id: 'seed4', text: 'Set up analytics dashboard',   tag: 'work',     done: false, dueDate: null },
    { id: 'seed5', text: 'Finish Udemy course',          tag: 'personal', done: false, dueDate: null },
  ];
  saveTodos();
}
