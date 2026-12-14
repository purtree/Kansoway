import {mkdir, writeFile, rm, readdir} from 'node:fs/promises';
import {content} from './content.mjs';
import {editions} from './editions.mjs';
import {articles} from './journal-data.mjs';
import {brandContent} from './brand-content.mjs';
import {editorialUI} from './editorial-ui.mjs';
import {offerPage} from './offer-template.mjs';
import {modularContent} from './modular-content.mjs';
import {studioPage} from './studio-template.mjs';
import {homePage,aboutPage,journalPage,articlePage} from './editorial-pages.mjs';
import {wordmark, iconFile, logoFile} from './logo.mjs';

const langs=['cs','en','de'];
const publicSite=process.env.PUBLIC_SITE==='1';
if(publicSite&&!process.env.SITE_ORIGIN)throw new Error('Public build requires SITE_ORIGIN.');
const siteOrigin=new URL(process.env.SITE_ORIGIN||'http://localhost:4173');
if(!['http:','https:'].includes(siteOrigin.protocol)||siteOrigin.pathname!=='/'||siteOrigin.search||siteOrigin.hash||siteOrigin.username||siteOrigin.password)throw new Error('SITE_ORIGIN must be an absolute HTTP(S) origin without a path, query or credentials.');
const origin=siteOrigin.origin;
const langLabels={cs:'Čeština',en:'English',de:'Deutsch'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const breaks=s=>esc(s).replace(/\n/g,'<br> ');
const base=l=>l==='cs'?'./':'../';
const findArticle=(l,id)=>articles[l].find(a=>a.id===id);
const page=(l,key=null)=>{
  const u=editorialUI[l];
  const name=key===null?'index':key==='drop'?'drop-001':key==='studio'?'kanso-link':key==='about'?u.aboutSlug:key==='journal'?u.journalSlug:findArticle(l,key)?.slug;
  if(!name)throw new Error(`Unknown page ${l}/${key}`);
  return `${l==='cs'?'':l+'/'}${name}.html`;
};
const pageUrl=(l,key=null)=>`${origin}/${l==='cs'&&key===null?'':page(l,key)}`;
const alternateUrls=key=>[...langs.map(l=>[l,pageUrl(l,key)]),['x-default',pageUrl('cs',key)]];
const link=(l,d,key=null)=>base(l)+page(d,key);
const image=(l,file,alt,attrs='')=>`<img src="${base(l)}assets/${file}" alt="${esc(alt)}" ${attrs}>`;
const mailIntro={cs:'Dobrý den,\nzajímá mě:\n\n',en:'Hello,\nI would like to know more about:\n\n',de:'Hallo,\nich möchte mehr erfahren über:\n\n'};
const mailEnd={cs:'\n\nDěkuji.',en:'\n\nThank you.',de:'\n\nVielen Dank.'};
const mail=(l,label)=>`mailto:petr@stillma.com?subject=${encodeURIComponent('Kanso Way — '+label)}&body=${encodeURIComponent(mailIntro[l]+label+mailEnd[l])}`;

function header(l,key){
  const t=content[l],u=editorialUI[l],home=key===null?'':link(l,l);
  const nav=[{label:u.collectionNav,href:home+'#collection'},{label:u.artNav,href:home+'#art'},{label:u.studioNav,href:link(l,l,'studio'),key:'studio'},{label:u.journalNav,href:link(l,l,'journal'),key:'journal'},{label:u.aboutNav,href:link(l,l,'about'),key:'about'}];
  return `<a class="skip-link" href="#main">${esc(t.skip)}</a><header class="site-header"><div class="frame header-row"><a href="${link(l,l)}" class="brand" aria-label="Kanso Way by STILLMA">${wordmark}</a><nav id="main-menu" class="primary" aria-label="${esc(t.navigation)}">${nav.map(n=>`<a href="${n.href}" ${n.key===key?'aria-current="page"':''}>${esc(n.label)}</a>`).join('')}</nav><div class="header-right"><nav class="languages" aria-label="${esc(t.languages)}">${langs.map(x=>`<a href="${link(l,x,key)}" lang="${x}" hreflang="${x}" aria-label="${langLabels[x]}" ${l===x?'aria-current="page"':''}>${x==='cs'?'CZ':x.toUpperCase()}</a>`).join('')}</nav><button class="menu-toggle" aria-controls="main-menu" aria-expanded="false" data-open-label="${esc(t.menu)}" data-close-label="${esc(t.close)}"><span>${esc(t.menu)}</span><span class="menu-symbol" aria-hidden="true"></span></button></div></div></header>`;
}
function footer(l,key){
  const t=content[l],c=brandContent[l],u=editorialUI[l],home=key===null?'':link(l,l);
  return `<footer class="site-footer"><div class="frame"><div class="footer-top"><div><p class="eyebrow">BY STILLMA</p><p class="footer-description">${esc(c.footer.text)}</p><p class="footer-motto">Experience less, live more.</p></div><div class="footer-links"><a href="${link(l,l,'about')}">${esc(u.aboutNav)}</a><a href="${link(l,l,'journal')}">${esc(u.journalNav)}</a><a href="${home}#drops">${esc(editions[l].nav[1])}</a><a href="mailto:petr@stillma.com">${esc(t.contact)}</a><a href="https://www.stillma.com/">${esc(t.parent)}</a></div></div><p class="footer-word" aria-hidden="true">KANSO WAY</p><div class="footer-bottom"><p>© 2026 Kanso Way by STILLMA</p><p>${esc(c.footer.note)}</p></div></div></footer>`;
}
function shell(l,key,body){
  const e=editions[l],c=brandContent[l],u=editorialUI[l],a=findArticle(l,key),b=base(l);
  const title=a?a.title+' | Kanso Way':key==='studio'?modularContent[l].metaTitle:key==='drop'?e.drop.detailTitle+' | Kanso Way':key==='about'?u.aboutNav+' | Kanso Way':key==='journal'?u.journalTitle:'Kanso Way — '+c.hero.title.replace(/\n/g,' ');
  const description=a?.summary??(key==='studio'?modularContent[l].metaDescription:key==='drop'?e.drop.intro:key==='about'?c.about.lead:key==='journal'?u.journalIntro:c.hero.intro);
  const shareImage=a?(a.image.endsWith('.svg')?'kanso-link-gallery-concept.webp':a.image):key==='studio'?'kanso-link-gallery-concept.webp':key==='drop'?'towel-set-study.webp':'kanso-editorial-home.webp';
  const shareAlt=a?(a.image.endsWith('.svg')?modularContent[l].heroAlt:a.alt):key==='studio'?modularContent[l].heroAlt:key==='drop'?e.packages.items[0].alt:u.heroAlt;
  const node={'@context':'https://schema.org','@type':a?'Article':key==='journal'?'CollectionPage':key==='about'?'AboutPage':'WebPage',name:title,description,url:pageUrl(l,key),inLanguage:l,isPartOf:{'@type':'WebSite',name:'KANSO WAY',url:origin+'/'} };
  if(a)Object.assign(node,{headline:a.title,image:origin+'/assets/'+shareImage,author:{'@type':'Organization',name:'KANSO WAY',url:origin+'/'},publisher:{'@type':'Organization',name:'STILLMA',url:'https://www.stillma.com/'}});
  const json=JSON.stringify(node).replace(/</g,'\\u003c');
  return `<!doctype html>\n<html lang="${l}" class="no-js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="${publicSite?'index, follow':'noindex, nofollow'}"><meta name="theme-color" content="#f3f2ee"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(pageUrl(l,key))}"><meta property="og:type" content="${a?'article':'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(pageUrl(l,key))}"><meta property="og:image" content="${esc(origin)}/assets/${shareImage}"><meta property="og:image:alt" content="${esc(shareAlt)}"><meta property="og:site_name" content="KANSO WAY"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${b}assets/icon.svg" type="image/svg+xml"><link rel="preload" href="${b}assets/space-grotesk-bold.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${b}assets/work-sans-regular.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${b}styles.css">${key==='studio'?`<link rel="stylesheet" href="${b}modular-system.css">`:''}<link rel="stylesheet" href="${b}editorial.css"><script src="${b}app.js" defer></script>${alternateUrls(key).map(([lang,url])=>`<link rel="alternate" hreflang="${lang}" href="${esc(url)}">`).join('\n')}<script type="application/ld+json">${json}</script></head><body data-page="${esc(a?'article':key??'home')}">${header(l,key)}<main id="main" tabindex="-1">${body}</main>${footer(l,key)}</body></html>\n`;
}
const ctx=l=>({l,b:base(l),t:content[l],e:editions[l],c:brandContent[l],u:editorialUI[l],s:modularContent[l],articles:articles[l],esc,breaks,image,mail,href:key=>link(l,l,key)});
for(const dir of ['dist','dist/en','dist/de']){
  await mkdir(dir,{recursive:true});
  for(const name of await readdir(dir))if(name.endsWith('.html'))await rm(dir+'/'+name);
}
for(const l of langs){
  const x=ctx(l);
  await writeFile('dist/'+page(l),shell(l,null,homePage(x)));
  await writeFile('dist/'+page(l,'about'),shell(l,'about',aboutPage(x)));
  await writeFile('dist/'+page(l,'journal'),shell(l,'journal',journalPage(x)));
  await writeFile('dist/'+page(l,'drop'),shell(l,'drop',offerPage({...x,homeHref:link(l,l)})));
  await writeFile('dist/'+page(l,'studio'),shell(l,'studio',studioPage({l,esc,image,homeHref:link(l,l),journalHref:link(l,l,'modularity')})));
  for(const a of articles[l])await writeFile('dist/'+page(l,a.id),shell(l,a.id,articlePage(x,a)));
}
await writeFile('dist/assets/icon.svg',iconFile);
await writeFile('dist/assets/kanso-way-logo.svg',logoFile());
await writeFile('dist/assets/kanso-way-logo-light.svg',logoFile(true));
const keys=[null,'about','journal','drop','studio',...articles.cs.map(a=>a.id)];
if(publicSite){
  const entries=langs.flatMap(l=>keys.map(key=>`  <url><loc>${esc(pageUrl(l,key))}</loc>${alternateUrls(key).map(([lang,url])=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${esc(url)}"/>`).join('')}</url>`));
  await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`);
  await writeFile('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
}else{
  await writeFile('dist/robots.txt','User-agent: *\nDisallow: /\n');
  await rm('dist/sitemap.xml',{force:true});
}
console.log(`Built ${keys.length*langs.length} pages: home, brand, journal, drop, Studio and ${articles.cs.length} articles in each of 3 languages (${publicSite?'public':'private'}: ${origin}).`);
