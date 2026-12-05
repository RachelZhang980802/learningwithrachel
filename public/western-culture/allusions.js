(() => {
  'use strict';
  const entries=window.ALLUSIONS_CONTENT;
  if(!Array.isArray(entries)||!entries.length)return;
  const $=id=>document.getElementById(id), card=$('card'), body=$('card-body'), layout=$('reader-layout'), panel=$('material-card');
  const desktop=matchMedia('(min-width:1041px)');
  let index=0,active=null,activeWord=null,playing=false,timer=null;
  const current=()=>entries[index];
  const dialogOpen=()=>$('contents-dialog').open;
  function sourceLabel(source){return source.label;}
  function link(source){const a=document.createElement('a');a.href=source.href;a.target='_blank';a.rel='noopener';a.textContent=sourceLabel(source);return a;}
  function wordsFor(block){
    const text=current()[block].text, anchors=(current().anchors||[]).filter(a=>a.block===block);
    const ranges=anchors.map(a=>{let pos=-1;for(let n=0;n<=(a.occurrence||0);n++)pos=text.indexOf(a.text,pos+1);return {...a,start:pos,end:pos+a.text.length};}).filter(a=>a.start>=0).sort((a,b)=>a.start-b.start);
    const p=document.createElement('p');p.className='content-text';let cursor=0;
    for(const a of ranges){if(a.start<cursor)continue;p.append(document.createTextNode(text.slice(cursor,a.start)));const button=document.createElement('button');button.type='button';button.className='material-word';button.textContent=a.text;button.dataset.material=a.materialId;button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','material-card');button.setAttribute('aria-label',`${a.text}: view related material`);button.addEventListener('click',()=>toggleMaterial(a.materialId,button));p.append(button);cursor=a.end;}
    p.append(document.createTextNode(text.slice(cursor)));return p;
  }
  function renderBody(){
    body.replaceChildren();
    for(const block of ['definition','story','example']){const section=document.createElement('section');section.className='content-block';section.dataset.block=block;section.setAttribute('aria-label',{definition:'Meaning',story:'Origin and story',example:'Example'}[block]);section.append(wordsFor(block));if(block==='definition'){const zh=document.createElement('p');zh.className='definition-zh';zh.lang='zh-Hans';zh.textContent=current().definition.zh;section.append(zh);}const cite=document.createElement('p');cite.className='source-line';cite.append(link(current()[block].source));section.append(cite);body.append(section);}
  }
  function closeMaterial({restoreFocus=false}={}){
    if(activeWord){activeWord.setAttribute('aria-expanded','false');if(restoreFocus)activeWord.focus();}
    active=null;activeWord=null;panel.hidden=true;layout.classList.remove('has-material');layout.append(panel);schedule();
  }
  function placeMaterial(){
    if(!activeWord||panel.hidden)return;
    if(desktop.matches){layout.append(panel);layout.classList.add('has-material');const y=activeWord.getBoundingClientRect().top-card.getBoundingClientRect().top;const height=panel.getBoundingClientRect().height;panel.style.setProperty('--material-top',`${Math.max(8,Math.min(y-40,layout.clientHeight-height-12))}px`);}
    else{layout.classList.remove('has-material');activeWord.closest('.content-block').append(panel);panel.style.removeProperty('--material-top');}
  }
  function toggleMaterial(id,word){
    if(active===id&&activeWord===word){closeMaterial();return;}
    closeMaterial();const material=current().materials.find(m=>m.id===id);if(!material)return;
    stop();active=id;activeWord=word;word.setAttribute('aria-expanded','true');
    const images=$('material-images');images.replaceChildren();images.classList.toggle('has-clipping',material.kind==='clipping');
    for(const pic of material.images){const a=document.createElement('a');a.href=pic.original||pic.file;a.target='_blank';a.rel='noopener';a.title='Open original image';const image=document.createElement('img');image.src=pic.file;image.alt=pic.alt;image.width=pic.width;image.height=pic.height;image.addEventListener('load',placeMaterial,{once:true});a.append(image);images.append(a);}
    $('material-caption').textContent=material.caption;const cite=$('material-source');cite.href=material.source.href;cite.textContent=sourceLabel(material.source);panel.hidden=false;placeMaterial();requestAnimationFrame(()=>{placeMaterial();if(!desktop.matches){const p=panel.getBoundingClientRect(),b=body.getBoundingClientRect();body.scrollTop+=Math.max(0,Math.min(p.bottom-b.bottom+12,p.top-b.top-12));}});schedule();
    $('reader-status').textContent=`Related material opened: ${material.caption}`;
  }
  function renderDock(){
    const tabs=$('topic-tabs');tabs.replaceChildren();
    for(const n of [index-1,index,index+1]){const b=document.createElement('button');b.type='button';b.className='topic-tab';if(n<0||n>=entries.length){b.classList.add('empty');b.disabled=true;b.setAttribute('aria-hidden','true');}else{b.textContent=entries[n].title;b.title=entries[n].title;if(n===index)b.setAttribute('aria-current','true');b.addEventListener('click',()=>show(n));}tabs.append(b);}
    $('previous-topic').disabled=index===0;$('next-topic').disabled=index===entries.length-1;
    document.querySelectorAll('#topic-list button').forEach(b=>{if(Number(b.dataset.index)===index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
  }
  function show(n,{manual=true,hash=true}={}){
    if(n<0||n>=entries.length)return;if(manual)stop();closeMaterial();index=n;
    $('card-title').textContent=current().title;$('card-title').classList.toggle('long-title',current().title.length>26);$('card-title-zh').textContent=current().titleZh;
    renderBody();body.scrollTop=0;renderDock();if(hash)history.replaceState(null,'','#'+current().id);
    $('reader-status').textContent=current().title;document.title=`${current().title} · Western Culture`;schedule();
  }
  function schedule(){clearTimeout(timer);if(!playing||document.hidden||dialogOpen())return;timer=setTimeout(()=>{if(!playing||document.hidden||dialogOpen())return;if(index===entries.length-1)stop();else show(index+1,{manual:false});},3000);}
  function updatePlay(){const label=playing?'Pause automatic playback':'Start automatic playback';$('play').textContent=playing?'Ⅱ':'▶';$('play').setAttribute('aria-pressed',String(playing));$('play').setAttribute('aria-label',label);$('play').title=playing?'Pause automatic playback · next allusion in 3 seconds':label;}
  function stop(){playing=false;clearTimeout(timer);updatePlay();}
  $('previous-topic').addEventListener('click',()=>show(index-1));$('next-topic').addEventListener('click',()=>show(index+1));
  $('play').addEventListener('click',()=>{if(playing){stop();return;}closeMaterial();if(index===entries.length-1)show(0,{manual:false});playing=true;updatePlay();schedule();});$('close-material').addEventListener('click',()=>closeMaterial({restoreFocus:true}));
  body.addEventListener('scroll',()=>{if(desktop.matches)placeMaterial();},{passive:true});window.addEventListener('resize',placeMaterial);desktop.addEventListener('change',placeMaterial);document.addEventListener('visibilitychange',schedule);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){closeMaterial({restoreFocus:true});return;}if(dialogOpen()||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}});
  entries.forEach((entry,n)=>{const b=document.createElement('button');b.type='button';b.dataset.index=n;const title=document.createElement('span');title.textContent=entry.title;const zh=document.createElement('small');zh.lang='zh-Hans';zh.textContent=entry.titleZh;b.append(title,zh);b.addEventListener('click',()=>{$('contents-dialog').close();show(n);$('contents-button').focus();});$('topic-list').append(b);});
  $('search').addEventListener('input',()=>{const term=$('search').value.toLocaleLowerCase().trim();document.querySelectorAll('#topic-list button').forEach(b=>{b.hidden=!b.textContent.toLocaleLowerCase().includes(term);});});
  $('contents-button').addEventListener('click',()=>{stop();$('contents-dialog').showModal();$('search').focus();});
  $('contents-dialog').querySelector('.close-dialog').addEventListener('click',()=>$('contents-dialog').close());$('contents-dialog').addEventListener('close',schedule);
  $('contents-dialog').addEventListener('click',e=>{if(e.target!==$('contents-dialog'))return;const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();});
  function fromHash(){let h;try{h=decodeURIComponent(location.hash.slice(1));}catch{h='';}let n=entries.findIndex(t=>t.id===h);if(n<0){const old=window.ALLUSIONS_DATA.pages.find(p=>p.id===h);if(old){const topicId=window.ALLUSIONS_DATA.topics[old.topic]?.id;n=entries.findIndex(t=>t.id===topicId);}}show(n>=0?n:0,{hash:h==='topic-1'});}
  window.addEventListener('hashchange',fromHash);fromHash();
})();
