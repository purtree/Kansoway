'use strict';
document.documentElement.classList.replace('no-js','js');
const menuButton=document.querySelector('.menu-toggle');
const menu=document.querySelector('#main-menu');
function setMenu(open){
  if(!menuButton||!menu)return;
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.querySelector('span').textContent=open?menuButton.dataset.closeLabel:menuButton.dataset.openLabel;
  menu.classList.toggle('is-open',open);
}
menuButton?.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true'));
menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('click',e=>{if(menuButton&&menu&&!menu.contains(e.target)&&!menuButton.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuButton?.getAttribute('aria-expanded')==='true'){setMenu(false);menuButton.focus()}});

// The studio contact action only prepares a message in the visitor's mail app.
const studioTopic=document.querySelector('select[data-studio-topic]');
const studioLink=document.querySelector('[data-studio-link]');
const studioMailBase=studioLink?.getAttribute('href')?.split('?')[0];
function syncStudioLink(){
  if(!studioTopic||!studioLink||!studioMailBase?.startsWith('mailto:'))return;
  const option=studioTopic.selectedOptions[0];
  if(!option?.dataset.mailLabel||option.dataset.mailBody===undefined)return;
  const subject='Kanso Way — Kanso-Link / '+option.dataset.mailLabel;
  studioLink.href=studioMailBase+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(option.dataset.mailBody);
}
function syncStudioFromTab(button){
  if(!studioTopic||!button.dataset.mailLabel)return;
  const topicId=button.dataset.studioTopic||button.dataset.hash||button.id;
  const options=[...studioTopic.options];
  const option=options.find(item=>item.value===topicId)||options.find(item=>item.dataset.mailLabel===button.dataset.mailLabel);
  if(option){studioTopic.value=option.value;syncStudioLink()}
}
studioTopic?.addEventListener('change',syncStudioLink);
syncStudioLink();

const tabGroups=[];
document.querySelectorAll('[data-tabs]').forEach(group=>{
  const panels=[...group.querySelectorAll('[role=tabpanel]')].filter(panel=>panel.closest('[data-tabs]')===group);
  const panelIds=new Set(panels.map(panel=>panel.id));
  const buttons=[...group.querySelectorAll('[role=tab]')].filter(button=>button.closest('[data-tabs]')===group&&panelIds.has(button.getAttribute('aria-controls')));
  if(!buttons.length)return;
  const activate=(button,focus=false,updateUrl=false)=>{
    buttons.forEach(b=>{const selected=b===button;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1});
    panels.forEach(panel=>{panel.hidden=panel.id!==button.getAttribute('aria-controls')});
    if(focus)button.focus({preventScroll:true});
    if(updateUrl&&button.dataset.hash)history.replaceState(null,'','#'+encodeURIComponent(button.dataset.hash));
    // Preserve the Art Collection as the default inquiry. Only a deliberate
    // scene selection (or a scene deep link) changes the interest topic.
    if(updateUrl || (button.dataset.hash && location.hash.slice(1) === button.dataset.hash)) syncStudioFromTab(button);
  };
  buttons.forEach((button,index)=>{
    button.addEventListener('click',()=>activate(button,false,true));
    button.addEventListener('keydown',e=>{
      let i=index;
      if(e.key==='ArrowRight')i=(index+1)%buttons.length;
      else if(e.key==='ArrowLeft')i=(index-1+buttons.length)%buttons.length;
      else if(e.key==='Home')i=0;
      else if(e.key==='End')i=buttons.length-1;
      else return;
      e.preventDefault();activate(buttons[i],true,true);
      buttons[i].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    });
  });
  activate(buttons.find(button=>button.getAttribute('aria-selected')==='true')||buttons[0]);
  tabGroups.push({group,buttons,activate});
});
function applyHash(){
  let hash;
  try{hash=decodeURIComponent(location.hash.slice(1))}catch{return}
  if(!hash)return;
  for(const {group,buttons,activate} of tabGroups){
    const target=buttons.find(button=>button.dataset.hash===hash);
    if(!target)continue;
    activate(target);
    const targetId=group.dataset.scrollTarget?.replace(/^#/,'');
    const scrollTarget=(targetId?document.getElementById(targetId):null)||group.closest('section')||group;
    scrollTarget.scrollIntoView({block:'start',behavior:'instant'});
    break;
  }
}
if(location.hash)applyHash();
window.addEventListener('hashchange',applyHash);

// One gallery can be opened from several places, including repeated scene images.
const lightbox=document.querySelector('dialog.lightbox');
const galleryImage=lightbox?.querySelector('[data-lightbox-image]');
const galleryOpeners=[...document.querySelectorAll('[data-lightbox-open]')].filter(button=>button.dataset.gallerySrc);
const galleryItems=[];
const galleryIndices=new Map();
for(const button of galleryOpeners){
  const id=button.dataset.galleryId||button.dataset.gallerySrc;
  if(galleryIndices.has(id))continue;
  galleryIndices.set(id,galleryItems.length);
  galleryItems.push({src:button.dataset.gallerySrc,alt:button.dataset.galleryAlt||'',caption:button.dataset.galleryCaption||''});
}
if(lightbox&&galleryImage&&galleryItems.length&&typeof lightbox.showModal==='function'){
  const galleryCaption=lightbox.querySelector('[data-lightbox-caption]');
  const galleryCount=lightbox.querySelector('[data-lightbox-count]');
  const previous=lightbox.querySelector('[data-lightbox-prev]');
  const next=lightbox.querySelector('[data-lightbox-next]');
  let galleryIndex=0;
  let galleryOpener=null;
  let scrollState=null;
  const bodyStyleKeys=['position','top','left','width','overflow','paddingRight'];

  function lockPageScroll(){
    if(scrollState)return;
    const body=document.body;
    const root=document.documentElement;
    const scrollbarWidth=Math.max(0,window.innerWidth-root.clientWidth);
    const paddingRight=parseFloat(getComputedStyle(body).paddingRight)||0;
    scrollState={x:window.scrollX,y:window.scrollY,body:Object.fromEntries(bodyStyleKeys.map(key=>[key,body.style[key]])),rootOverflow:root.style.overflow};
    root.style.overflow='hidden';
    body.style.position='fixed';
    body.style.top=-scrollState.y+'px';
    body.style.left=-scrollState.x+'px';
    body.style.width='100%';
    body.style.overflow='hidden';
    if(scrollbarWidth)body.style.paddingRight=paddingRight+scrollbarWidth+'px';
  }
  function unlockPageScroll(){
    if(!scrollState)return;
    const state=scrollState;
    scrollState=null;
    const root=document.documentElement;
    for(const key of bodyStyleKeys)document.body.style[key]=state.body[key];
    root.style.overflow=state.rootOverflow;
    const scrollBehavior=root.style.scrollBehavior;
    root.style.scrollBehavior='auto';
    window.scrollTo(state.x,state.y);
    root.style.scrollBehavior=scrollBehavior;
  }
  function showGalleryImage(index){
    galleryIndex=(index+galleryItems.length)%galleryItems.length;
    const item=galleryItems[galleryIndex];
    galleryImage.src=item.src;
    galleryImage.alt=item.alt;
    galleryImage.loading='eager';
    if(galleryCaption)galleryCaption.textContent=item.caption;
    if(galleryCount)galleryCount.textContent=(galleryIndex+1)+' / '+galleryItems.length;
  }
  if(galleryCount){galleryCount.setAttribute('aria-live','polite');galleryCount.setAttribute('aria-atomic','true')}
  for(const control of [previous,next])if(control){control.disabled=galleryItems.length<2;control.hidden=galleryItems.length<2}
  for(const button of galleryOpeners){
    button.addEventListener('click',()=>{
      const id=button.dataset.galleryId||button.dataset.gallerySrc;
      galleryOpener=button;
      showGalleryImage(galleryIndices.get(id));
      if(!lightbox.open){lockPageScroll();try{lightbox.showModal()}catch{unlockPageScroll()}}
    });
  }
  previous?.addEventListener('click',()=>showGalleryImage(galleryIndex-1));
  next?.addEventListener('click',()=>showGalleryImage(galleryIndex+1));
  lightbox.querySelector('[data-lightbox-close]')?.addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('keydown',e=>{
    if(!lightbox.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'){e.preventDefault();showGalleryImage(galleryIndex-1)}
    else if(e.key==='ArrowRight'){e.preventDefault();showGalleryImage(galleryIndex+1)}
  });
  lightbox.addEventListener('click',e=>{if(e.target===lightbox){const r=lightbox.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)lightbox.close()}});
  lightbox.addEventListener('close',()=>{unlockPageScroll();if(galleryOpener?.isConnected)galleryOpener.focus({preventScroll:true})});
}

// Draft a real enquiry in the visitor's mail app. Nothing is submitted or stored here.
const interestTopic=document.querySelector('[data-interest-topic]');
const interestLink=document.querySelector('[data-interest-link]');
if(interestTopic&&interestLink){
  const syncInterest=()=>{const href=interestTopic.selectedOptions[0]?.dataset.mail;if(href)interestLink.href=href};
  interestTopic.addEventListener('change',syncInterest);
  syncInterest();
}
