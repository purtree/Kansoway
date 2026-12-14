import {modularContent} from './modular-content.mjs';
export function studioPage({l,esc,image,homeHref,journalHref}){
  const c=modularContent[l];
  if(!c)throw new Error('Unsupported language: '+l);
  const b=l==='cs'?'./':'../';
  const picture=(src,alt,attrs='')=>image(l,src,alt,attrs);
  const lightboxAttrs=(id,src,alt,caption)=>`data-lightbox-open data-gallery-id="${esc(id)}" data-gallery-src="${b}assets/${esc(src)}" data-gallery-alt="${esc(alt)}" data-gallery-caption="${esc(caption)}" aria-haspopup="dialog"`;
  const visual=(id,src,alt,caption,classes='',priority=false)=>{
    return `<figure class="kl-visual ${classes}"><div class="kl-visual-image">${picture(src,alt,`width="${src.startsWith('kanso-module')?'1200':'1500'}" height="${src.startsWith('kanso-module')?'850':'960'}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"`)}<button class="kl-zoom" type="button" ${lightboxAttrs(id,src,alt,caption)} aria-label="${esc(c.gallery.open+': '+caption)}"><span aria-hidden="true">↗</span><span>${esc(c.gallery.open)}</span></button></div><figcaption>${esc(caption)}</figcaption></figure>`;
  };
  const draft=(choice)=>`mailto:petr@stillma.com?subject=${encodeURIComponent('Kanso Way — Kanso-Link / '+choice.label)}&body=${encodeURIComponent(choice.body)}`;
  const modules=c.modules.tabs;
  if(modules.length!==6||new Set(modules.map(x=>x.id)).size!==6)throw new Error('Studio module data must include six unique modules.');
  const first=c.interest.choices[0];
  return `
<section class="kl-hero frame" aria-labelledby="kl-title">
  <a class="text-link kl-breadcrumb" href="${esc(homeHref)}#studio">${esc(c.breadcrumb)}</a>
  <div class="kl-hero-grid">
    <div class="kl-hero-copy">
      <p class="eyebrow">${esc(c.kicker)}</p>
      <h1 id="kl-title">${esc(c.title)}</h1>
      <h2 class="kl-hero-tagline">${esc(c.heroTitle)}</h2>
      <p class="kl-hero-lead">${esc(c.heroText)}</p>
      <div class="kl-hero-actions"><a class="button" href="#art-editions">${esc(c.heroPrimary)}</a><a class="text-link" href="#modules">${esc(c.heroSecondary)}</a></div>
      <p class="kl-hero-status">${esc(c.eyebrowFooter)}</p>
    </div>
    ${visual('kl-scene','kanso-link-gallery-concept.webp',c.heroAlt,c.heroCaption,'kl-hero-visual',true)}
  </div>
  <div class="kl-three-facts">${c.introTriplet.map(([no,title,text])=>`<div class="kl-fact"><span>${esc(no)}</span><div><h3>${esc(title)}</h3><p>${esc(text)}</p></div></div>`).join('')}</div>
</section>

<section class="kl-art" id="art-editions" aria-labelledby="kl-art-title"><div class="frame kl-art-grid">
  <div class="kl-art-copy"><p class="eyebrow">${esc(c.art.kicker)}</p><h2 id="kl-art-title">${esc(c.art.title)}</h2><p class="kl-art-desc">${esc(c.art.desc)}</p>
  <div class="kl-art-editions">${c.art.editions.map(([name,desc],i)=>`<div><span class="kl-number">0${i+1}</span><div><h3>${esc(name)}</h3><p>${esc(desc)}</p></div></div>`).join('')}</div>
  <p class="kl-art-note">${esc(c.art.smallPrint)}</p>
  <a href="#modules" class="text-link light">${esc(c.heroSecondary)}</a></div>
  ${visual('kl-art-collection','kanso-art-inserts-study.svg',c.art.alt,c.art.caption,'kl-art-image')}
</div></section>

<section class="kl-interface frame" id="interface" aria-labelledby="kl-interface-title">
  <div class="kl-section-head"><div><p class="eyebrow">${esc(c.system.kicker)}</p><h2 id="kl-interface-title">${esc(c.system.title)}</h2></div><p>${esc(c.system.desc)}</p></div>
  <div class="kl-interface-grid">
    ${visual('kl-interface','kanso-interface-study.svg',c.system.visualAlt,c.system.visualCaption,'kl-interface-visual')}
    <div class="kl-interface-list">${c.system.traits.map(([h,p],i)=>`<div class="kl-interface-trait"><span class="kl-number">0${i+1}</span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></div>`).join('')}</div>
  </div>
</section>

<section class="kl-modules" id="modules" aria-labelledby="kl-modules-title"><div class="frame">
  <div class="kl-section-head"><div><p class="eyebrow">${esc(c.modules.kicker)}</p><h2 id="kl-modules-title">${esc(c.modules.title)}</h2></div><p>${esc(c.modules.desc)}</p></div>
  <div class="kl-module-catalog" data-tabs="modules" data-scroll-target="modules">
    <div class="kl-module-tabs" role="tablist" aria-label="${esc(c.modules.tabLabel)}">
      ${modules.map((m,i)=>`<button role="tab" id="module-${m.id}" aria-controls="module-panel-${m.id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-hash="module-${m.id}"><span class="kl-tab-index">0${i+1}</span><span>${esc(m.name)}</span><small>${esc(m.tag)}</small></button>`).join('')}
    </div>
    ${modules.map((m,i)=>`<div id="module-panel-${m.id}" role="tabpanel" aria-labelledby="module-${m.id}" class="kl-module-panel" tabindex="0" ${i?'hidden':''}>
      ${visual('kl-'+m.id,m.img,m.alt,m.name,'kl-module-photo')}
      <div class="kl-module-info"><p class="eyebrow">${esc(m.tag)} / 0${i+1}</p><h3>${esc(m.title)}</h3><p class="kl-module-desc">${esc(m.text)}</p><ul>${m.parts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p class="kl-concept-status">${esc(c.modules.status)}</p><a class="text-link" href="#studio-feedback">${esc(c.interest.button)}</a></div>
    </div>`).join('')}
  </div>
  <noscript><style>.kl-module-tabs{display:none}.kl-module-panel[hidden]{display:grid!important}.kl-module-panel{margin-bottom:38px}</style></noscript>
</div></section>

<section class="kl-compositions frame" id="compositions" aria-labelledby="kl-compositions-title">
  <div class="kl-section-head"><div><p class="eyebrow">${esc(c.compositions.kicker)}</p><h2 id="kl-compositions-title">${esc(c.compositions.title)}</h2></div><p>${esc(c.compositions.desc)}</p></div>
  <div class="kl-composition-grid">${c.compositions.items.map((it,i)=>`<article class="kl-composition-card">
    ${visual('kl-composition-'+i,it.image,it.alt,it.title,'kl-composition-image')}
    <div class="kl-composition-content"><span class="kl-number">0${i+1}</span><h3>${esc(it.title)}</h3><p>${esc(it.subtitle)}</p><p class="kl-composition-components">${esc(it.text)}</p></div>
    </article>`).join('')}</div>
  <p class="kl-fineprint">${esc(c.compositions.disclaimer)}</p>
</section>

<section class="kl-drops" id="editions" aria-labelledby="kl-drops-title"><span id="future" class="kl-anchor-alias" aria-hidden="true"></span><div class="frame kl-drops-grid">
 <div><p class="eyebrow">${esc(c.editions.kicker)}</p><h2 id="kl-drops-title">${esc(c.editions.title)}</h2><p class="kl-drops-lead">${esc(c.editions.desc)}</p></div>
 <div class="kl-drops-details">${c.editions.tiles.map(([h,p],i)=>`<div><span class="kl-number">0${i+1}</span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></div>`).join('')}<p class="kl-fineprint">${esc(c.editions.note)}</p><a class="text-link" href="#studio-feedback">${esc(c.interest.button)}</a></div>
</div></section>

<section class="kl-contact" id="studio-feedback" aria-labelledby="kl-contact-title"><div class="frame kl-contact-grid">
 <div><p class="eyebrow">${esc(c.interest.kicker)}</p><h2 id="kl-contact-title">${esc(c.interest.title)}</h2><p>${esc(c.interest.desc)}</p></div>
 <div class="kl-contact-controls"><label for="studio-topic">${esc(c.interest.label)}</label>
 <select id="studio-topic" data-studio-topic>${c.interest.choices.map(ch=>`<option value="${esc(ch.id)}" data-mail-label="${esc(ch.label)}" data-mail-body="${esc(ch.body)}">${esc(ch.label)}</option>`).join('')}</select>
 <a class="button" data-studio-link href="${esc(draft(first))}">${esc(c.interest.button)}</a><p class="kl-fineprint">${esc(c.interest.note)}</p>
 <a class="kl-contact-email" href="mailto:petr@stillma.com">petr@stillma.com</a></div>
</div></section>

<dialog class="lightbox link-lightbox kl-dialog" aria-label="${esc(c.gallery.label)}">
 <div class="lightbox-head"><span>Kanso-Link</span><button data-lightbox-close aria-label="${esc(c.gallery.close)}">${esc(c.gallery.close)}<span class="close-symbol" aria-hidden="true"></span></button></div>
 ${picture('kanso-system-gallery.svg',c.heroAlt,'data-lightbox-image width="1500" height="960" loading="lazy"')}
 <div class="lightbox-bottom"><p data-lightbox-caption>${esc(c.heroCaption)}</p><div class="lightbox-controls"><button data-lightbox-prev aria-label="${esc(c.gallery.prev)}">←</button><span data-lightbox-count aria-live="polite" aria-atomic="true">1 / 12</span><button data-lightbox-next aria-label="${esc(c.gallery.next)}">→</button></div></div>
</dialog>
`;
}
