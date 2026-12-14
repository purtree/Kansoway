import {mkdir, writeFile, rm} from 'node:fs/promises';
import {content} from './content.mjs';
import {editions} from './editions.mjs';
import {journal} from './journal.mjs';
import {offerPage} from './offer-template.mjs';
import {modularContent} from './modular-content.mjs';
import {studioPage} from './studio-template.mjs';
import {wordmark, iconFile, logoFile} from './logo.mjs';
import {homeTeaser} from './teasers.mjs';

const langs=['cs','en','de'];
const publicSite=process.env.PUBLIC_SITE==='1';
if(publicSite&&!process.env.SITE_ORIGIN)throw new Error('Public build requires SITE_ORIGIN.');
const siteOrigin=new URL(process.env.SITE_ORIGIN||'http://localhost:4173');
if(!['http:','https:'].includes(siteOrigin.protocol)||siteOrigin.pathname!=='/'||siteOrigin.search||siteOrigin.hash||siteOrigin.username||siteOrigin.password)throw new Error('SITE_ORIGIN must be an absolute HTTP(S) origin without a path, query or credentials.');
const origin=siteOrigin.origin;
const langLabels={cs:'Čeština',en:'English',de:'Deutsch'};
const anchors=['collection','drops','art','studio'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const breaks=s=>esc(s).replace(/\n/g,'<br>');
const base=l=>l==='cs'?'./':'../';
const page=(l,key=null)=>`${l==='cs'?'':l+'/'}${key===null?'index.html':key==='drop'?'drop-001.html':key==='studio'?'kanso-link.html':journal[l][key].slug+'.html'}`;
const pageUrl=(l,key=null)=>`${origin}/${l==='cs'&&key===null?'':page(l,key)}`;
const alternateUrls=key=>[...langs.map(l=>[l,pageUrl(l,key)]),['x-default',pageUrl('cs',key)]];
const link=(l,d,key=null)=>base(l)+page(d,key);
const image=(l,file,alt,attrs='')=>`<img src="${base(l)}assets/${file}" alt="${esc(alt)}" ${attrs}>`;
const mailIntro={cs:'Dobrý den,\nzajímá mě:\n\n',en:'Hello,\nI would like to know more about this Kanso Way selection:\n\n',de:'Hallo,\nich möchte mehr über diese Auswahl von Kanso Way erfahren:\n\n'};
const mailEnd={cs:'\n\nProsím, dejte mi vědět, až budete mít více informací.\n\nDěkuji.',en:'\n\nPlease share more information when the selection is ready.\n\nThank you.',de:'\n\nBitte senden Sie mir weitere Informationen, sobald die Auswahl bereit ist.\n\nVielen Dank.'};
const mail=(l,label)=>`mailto:petr@stillma.com?subject=${encodeURIComponent('Kanso Way — '+label)}&body=${encodeURIComponent(mailIntro[l]+label+mailEnd[l])}`;

function header(l,key){
  const t=content[l],e=editions[l],home=key===null?'':link(l,l);
  return `<a class="skip-link" href="#main">${esc(t.skip)}</a>
<header class="site-header"><div class="frame header-row">
<a href="${link(l,l)}" class="brand" aria-label="Kanso Way by STILLMA">${wordmark}</a>
<nav id="main-menu" class="primary" aria-label="${esc(t.navigation)}">${e.nav.map((n,j)=>`<a href="${home}#${anchors[j]}">${esc(n)}</a>`).join('')}</nav>
<div class="header-right"><nav class="languages" aria-label="${esc(t.languages)}">${langs.map(x=>`<a href="${link(l,x,key)}" lang="${x}" hreflang="${x}" aria-label="${langLabels[x]}" ${l===x?'aria-current="page"':''}>${x==='cs'?'CZ':x.toUpperCase()}</a>`).join('')}</nav>
<button class="menu-toggle" aria-controls="main-menu" aria-expanded="false" data-open-label="${esc(t.menu)}" data-close-label="${esc(t.close)}"><span>${esc(t.menu)}</span><span class="menu-symbol" aria-hidden="true"></span></button></div>
</div></header>`;
}
function footer(l,key){
  const t=content[l],e=editions[l],home=key===null?'':link(l,l);
  return `<footer class="site-footer"><div class="frame">
<div class="footer-top"><div><p class="eyebrow">BY STILLMA</p><p class="footer-description">${esc(e.footerText)}</p></div><div class="footer-links"><a href="${home}#about">${esc(t.nav[2])}</a><a href="${home}#journal">${esc(t.nav[3])}</a><a href="mailto:petr@stillma.com">${esc(t.contact)}</a><a href="https://www.stillma.com/">${esc(t.parent)}</a></div></div>
<p class="footer-word" aria-hidden="true">KANSO WAY</p>
<div class="footer-bottom"><p>© 2026 Kanso Way by STILLMA</p><p>${esc(e.footerNote)}</p></div>
</div></footer>`;
}
function shell(l,key,body){
  const e=editions[l],a=typeof key==='number'?journal[l][key]:null,b=base(l);
  const title=a?a.title+' | Kanso Way':key==='studio'?modularContent[l].metaTitle:key==='drop'?e.drop.detailTitle+' | Kanso Way':'Kanso Way — Best of World Collection';
  const description=a?.summary??(key==='studio'?modularContent[l].metaDescription:key==='drop'?e.drop.intro:e.intro);
  const shareImage=key==='studio'?'kanso-link-workspace.webp':key==='drop'?'towel-set-study.webp':'hero-materials.webp';
  return `<!doctype html>
<html lang="${l}" class="no-js"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="${publicSite?'index, follow':'noindex, nofollow'}"><meta name="theme-color" content="#f3f2ee">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(pageUrl(l,key))}">
<meta property="og:type" content="${a?'article':'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(pageUrl(l,key))}"><meta property="og:image" content="${esc(origin)}/assets/${shareImage}">
<link rel="icon" href="${b}assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="${b}assets/space-grotesk-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${b}assets/work-sans-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}styles.css"><link rel="stylesheet" href="${b}teasers.css">${key==='studio'?`<link rel="stylesheet" href="${b}modular-system.css">`:''}<script src="${b}app.js" defer></script>
${alternateUrls(key).map(([lang,url])=>`<link rel="alternate" hreflang="${lang}" href="${esc(url)}">`).join('\n')}
</head><body>${header(l,key)}<main id="main" tabindex="-1">${body}</main>${footer(l,key)}</body></html>\n`;
}
function home(l){
  const t=content[l],e=editions[l],s=modularContent[l];
  return shell(l,null,`
<section class="hero frame" aria-labelledby="hero-title">
<div class="hero-top"><div><p class="eyebrow hero-label">${esc(e.heroLabel)}</p><h1 id="hero-title">${e.hero.map(x=>`<span>${esc(x)}</span>`).join('')}</h1></div><div class="hero-intro"><p>${esc(e.intro)}</p><div class="hero-actions"><a class="button" href="#collection">${esc(e.cta)}</a><a class="text-link" href="${link(l,l,'drop')}">${esc(e.secondaryCta)}</a></div></div></div>
<figure class="hero-figure">${image(l,'hero-materials.webp',t.heroAlt,'width="1536" height="1024" fetchpriority="high" decoding="async"')}<figcaption><span>${esc(t.heroCaption)}</span><span class="material-list">${t.materials.map(m=>`<span>${esc(m)}</span>`).join('')}</span></figcaption></figure>
<div class="collection-lines">${e.lines.map((line,i)=>`<a href="#${line.id}"><span class="line-number">0${i+1}</span><div><h2>${esc(line.label)}</h2><p>${esc(line.text)}</p></div><span class="arrow-diagonal" aria-hidden="true">↗</span></a>`).join('')}</div>
</section>

<section class="collection frame world-collection" id="collection" aria-labelledby="collection-title">
<div class="section-heading"><div><p class="eyebrow">${esc(e.worldLabel)}</p><h2 id="collection-title">${breaks(e.worldHeading)}</h2></div><p class="section-intro">${esc(e.worldIntro)}</p></div>
<div class="category-explorer" data-tabs="regions"><div class="tab-list category-tabs region-tabs" role="tablist" aria-label="${esc(e.originLabel)}">${e.regions.map((r,j)=>`<button role="tab" id="tab-${r.id}" aria-controls="panel-${r.id}" aria-selected="${j===0}" tabindex="${j===0?0:-1}" data-hash="collection-${r.id}"><span>${esc(r.name)}</span><span class="region-country">${esc(r.topic||r.country)}</span></button>`).join('')}</div>
${e.regions.map((r,j)=>`<div class="range-panel region-panel" id="panel-${r.id}" role="tabpanel" aria-labelledby="tab-${r.id}" tabindex="0" ${j?'hidden':''}>
<figure class="range-figure">${image(l,r.image,r.alt,'width="1280" height="960" loading="lazy" decoding="async"')}<figcaption>${esc(t.studyCaption)}</figcaption></figure>
<div class="range-copy"><p class="state-label">${esc(r.name)} / ${esc(r.country)}</p><h3>${breaks(r.title)}</h3><p class="range-description">${esc(r.text)}</p><ul class="product-types">${r.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="text-link" href="${r.id==='guangdong'?link(l,l,'studio'):r.link}">${esc(r.linkLabel)}</a></div>
</div>`).join('')}
<p class="collection-note">${esc(e.originNote)}</p>
<noscript><style>.range-panel[hidden]{display:grid!important}.category-tabs{display:none}.range-panel{margin-bottom:4rem}</style></noscript>
</div></section>

<section class="drop-section" id="drops" aria-labelledby="drop-title"><div class="frame drop-layout">
<div class="drop-copy"><p class="eyebrow">${esc(e.drop.eyebrow)}</p><h2 id="drop-title">${breaks(e.drop.title)}</h2><p>${esc(e.drop.intro)}</p><p class="state-label">${esc(e.drop.status)}</p><a class="button" href="${link(l,l,'drop')}">${esc(e.drop.cta)}</a></div>
<a class="drop-image" href="${link(l,l,'drop')}" tabindex="-1" aria-hidden="true">${image(l,'towel-set-study.webp','','width="1536" height="1024" loading="lazy" decoding="async"')}<span class="drop-image-label">DROP 001 <span aria-hidden="true">↗</span></span></a>
</div><div class="frame drop-release-note" id="preorders"><p>${esc(e.preorder.intro)}</p><p>${esc(e.preorder.status)}</p></div></section>

<section class="packages frame" id="packages" aria-labelledby="packages-title"><div class="section-heading"><div><p class="eyebrow">${esc(e.packages.eyebrow)}</p><h2 id="packages-title">${breaks(e.packages.title)}</h2></div><p class="section-intro">${esc(e.packages.intro)}</p></div>
<div class="package-grid">${e.packages.items.map((p,j)=>`<article class="package-card" id="${p.id}"><figure>${image(l,j===0?'towel-set-study.webp':p.image,p.alt,'width="1280" height="960" loading="lazy" decoding="async"')}<figcaption>${esc(t.studyCaption)}</figcaption></figure><div class="package-topline"><p class="eyebrow">${esc(p.way)}</p><p>${esc(p.state)}</p></div><h3>${esc(p.name)}</h3><p class="package-description">${esc(p.description)}</p><details class="package-details"><summary>${esc(e.packages.contentLabel)}<span aria-hidden="true">+</span></summary><div><ul>${p.components.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><h4>${esc(e.packages.whyLabel)}</h4><p>${esc(p.reason)}</p><a class="text-link" href="${esc(mail(l,p.name))}">${esc(e.packages.interestLabel)}</a><p class="mail-note">${esc(e.preorder.mailNote)}</p></div></details></article>`).join('')}</div>
<div class="gift-note"><h3>${esc(e.packages.giftTitle)}</h3><p>${esc(e.packages.giftText)}</p></div>
</section>

<section class="art-section" id="art" aria-labelledby="art-title"><div class="frame art-layout"><figure class="art-figure">${image(l,'art-teaser.webp',e.art.alt,'width="1536" height="1024" loading="lazy" decoding="async"')}<figcaption>${esc(e.art.caption)}</figcaption></figure><div class="art-copy"><p class="eyebrow">${esc(e.art.eyebrow)}</p><h2 id="art-title">${breaks(e.art.title)}</h2><p class="art-intro">${esc(e.art.text)}</p><p class="state-label">${esc(e.art.status)}</p><a class="text-link" href="${esc(mail(l,'Art Collection'))}">${esc(e.art.cta)}</a><a class="text-link" style="margin-top:7px" href="${link(l,l,'studio')}#art-editions">${esc(l==='cs'?'Art Collection na pracovním stole':l==='en'?'Art Collection for your desk':'Art Collection auf dem Schreibtisch')}</a><p class="mail-note">${esc(e.preorder.mailNote)}</p></div></div></section>

<section class="studio studio-overview" id="studio" aria-labelledby="studio-title"><div class="frame">
<div class="studio-heading"><div><p class="eyebrow">KANSO WAY / STUDIO</p><h2 id="studio-title">Kanso-Link</h2></div><div><h3>${esc(s.heroTitle)}</h3><p>${esc(s.heroText)}</p></div></div>
<div class="studio-preview-grid">
<a class="studio-preview-main" href="${link(l,l,'studio')}#art-editions">${image(l,'kanso-system-gallery.svg',s.heroAlt,'width="1500" height="960" loading="lazy" decoding="async"')}<span>Art & Objects<span aria-hidden="true">↗</span></span></a>
<a class="studio-preview-detail" href="${link(l,l,'studio')}#module-art">${image(l,'kanso-module-art.svg',s.modules.tabs[0].alt,'width="1200" height="850" loading="lazy" decoding="async"')}<span>Art Plate<span aria-hidden="true">↗</span></span></a>
<a class="studio-preview-detail" href="${link(l,l,'studio')}#module-tray">${image(l,'kanso-module-tray.svg',s.modules.tabs[2].alt,'width="1200" height="850" loading="lazy" decoding="async"')}<span>Tray<span aria-hidden="true">↗</span></span></a></div>
<ul class="studio-benefits">${s.introTriplet.map(([no,title])=>`<li><span aria-hidden="true">${no}</span>${esc(title)}</li>`).join('')}</ul>
<div class="studio-bottom"><a class="text-link light" href="${link(l,l,'studio')}#art-editions">${esc(s.heroPrimary)}</a><p>${esc(t.stage)}</p></div>
</div></section>
${homeTeaser({l,esc,image,studioHref:link(l,l,'studio')})}

<section class="about frame" id="about" aria-labelledby="about-title"><div><p class="eyebrow">${esc(e.about.label)}</p><h2 id="about-title">${breaks(e.about.title)}</h2></div><div class="about-body"><p class="about-lead">${esc(e.about.intro)}</p><p class="about-detail">${esc(e.about.text)}</p><div class="principles">${e.about.principles.map(([h,p])=>`<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>

<section class="journal frame" id="journal" aria-labelledby="journal-title"><div class="section-heading"><div><p class="eyebrow">${esc(t.journalLabel)}</p><h2 id="journal-title">${esc(t.journalHeading)}</h2></div></div><div class="journal-grid">${journal[l].map((a,j)=>`<article><a class="journal-image" href="${link(l,l,j)}" tabindex="-1" aria-hidden="true">${image(l,a.image,'','width="768" height="512" loading="lazy" decoding="async"')}</a><p class="eyebrow">${esc(a.kind)}</p><h3><a href="${link(l,l,j)}">${esc(a.title)}</a></h3><p class="journal-summary">${esc(a.summary)}</p><a class="text-link" href="${link(l,l,j)}" aria-label="${esc(t.read+': '+a.title)}">${esc(t.read)}</a></article>`).join('')}</div></section>

<section class="interest-section" id="interest" aria-labelledby="interest-title"><div class="frame interest-layout"><div><p class="eyebrow">KANSO WAY BY STILLMA</p><h2 id="interest-title">${breaks(e.contact.title)}</h2><p>${esc(e.contact.text)}</p></div><div class="interest-controls"><label for="interest-topic">${esc(e.contact.topicsLabel)}</label><select id="interest-topic" data-interest-topic>${e.contact.topics.map(topic=>`<option value="${topic.value}" data-mail="${esc(mail(l,topic.label))}">${esc(topic.label)}</option>`).join('')}</select><a class="button" data-interest-link href="${esc(mail(l,e.contact.topics[0].label))}">${esc(e.contact.button)}</a><p class="mail-note">${esc(e.contact.note)}</p><a class="interest-email" href="mailto:petr@stillma.com">petr@stillma.com</a></div></div></section>


`);
}
function article(l,i){
  const t=content[l],a=journal[l][i];
  return shell(l,i,`<article class="article frame"><a class="text-link breadcrumb" href="${link(l,l)}#journal">${esc(t.back)}</a><header class="article-heading"><p class="eyebrow">${esc(a.kind)}</p><h1>${esc(a.title)}</h1><p>${esc(a.summary)}</p></header>
<figure class="article-image">${image(l,a.image,a.alt,'width="1536" height="1024" decoding="async"')}<figcaption>${esc(i===0?t.studyCaption:t.studioCaption)}</figcaption></figure>
<div class="article-body">${a.paragraphs.map(([h,p])=>`<section><h2>${esc(h)}</h2><p>${esc(p)}</p></section>`).join('')}</div><aside class="related"><p class="eyebrow">${esc(t.related)}</p>${journal[l].map((v,j)=>j===i?'':`<a href="${link(l,l,j)}">${esc(v.title)}</a>`).join('')}</aside></article>`);
}
for(const oldPath of ['bez-aplikace.html','en/without-an-app.html','de/ohne-app.html']) await rm('dist/'+oldPath,{force:true});
for(const l of langs){
  await mkdir('dist/'+(l==='cs'?'':l),{recursive:true});
  await writeFile('dist/'+page(l),home(l));
  await writeFile('dist/'+page(l,'drop'),shell(l,'drop',offerPage({t:content[l],e:editions[l],l,b:base(l),esc,breaks,image,mail,homeHref:link(l,l)})));
  await writeFile('dist/'+page(l,'studio'),shell(l,'studio',studioPage({l,esc,image,homeHref:link(l,l),journalHref:link(l,l,2)})));
  for(let i=0;i<journal[l].length;i++)await writeFile('dist/'+page(l,i),article(l,i));
}
await writeFile('dist/assets/icon.svg',iconFile);
await writeFile('dist/assets/kanso-way-logo.svg',logoFile());
await writeFile('dist/assets/kanso-way-logo-light.svg',logoFile(true));
if(publicSite){
  const keys=[null,'drop','studio',...journal.cs.map((_,i)=>i)];
  const entries=langs.flatMap(l=>keys.map(key=>`  <url><loc>${esc(pageUrl(l,key))}</loc>${alternateUrls(key).map(([lang,url])=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${esc(url)}"/>`).join('')}</url>`));
  await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`);
  await writeFile('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
}else{
  await writeFile('dist/robots.txt','User-agent: *\nDisallow: /\n');
  await rm('dist/sitemap.xml',{force:true});
}
console.log(`Built 3 collection homepages, 3 drop detail pages, 3 Studio pages and 9 journal pages (${publicSite?'public':'private'}: ${origin}).`);
