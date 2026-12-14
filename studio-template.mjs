import {studioTeaser, studioArt} from './teasers.mjs';
/** Presentation of a proposed product, with six original visual studies. */
export function studioPage({c,l,esc,image,homeHref,journalHref}) {
  const assets = {
    workspace: ['kanso-link-workspace.webp', c.imageAlts.workspace, c.scenes.items[0].title],
    art: ['kanso-art-inserts-study.svg', c.imageAlts.art, c.modules.items[0].title],
    modules: ['kanso-link-modules.webp', c.imageAlts.modules, c.modules.title],
    change: ['kanso-link-change.webp', c.imageAlts.change, c.modules.items[0].title],
    detail: ['kanso-link-detail.webp', c.imageAlts.detail, c.modules.items[1].title],
    compact: ['kanso-link-compact.webp', c.imageAlts.compact, c.scenes.items[1].title],
    evening: ['kanso-link-evening.webp', c.imageAlts.evening, c.scenes.items[2].title],
  };
  const b=l==='cs'?'./':'../';
  const attrs=id=>`data-lightbox-open data-gallery-id="${id}" data-gallery-src="${b}assets/${assets[id][0]}" data-gallery-alt="${esc(assets[id][1])}" data-gallery-caption="${esc(assets[id][2])}" aria-haspopup="dialog"`;
  const visual=(id,extra='',eager=false)=>`<figure class="link-visual ${extra}"><div class="link-image-wrap">${image(l,assets[id][0],assets[id][1],`width="1536" height="1024" ${eager?'fetchpriority="high"':'loading="eager" fetchpriority="low"'} decoding="async"`)}<button class="image-zoom" ${attrs(id)} aria-label="${esc(c.gallery.open+': '+assets[id][2])}">${esc(c.gallery.open)}<span class="zoom-symbol" aria-hidden="true"></span></button></div><figcaption>${esc(assets[id][2])}</figcaption></figure>`;
  const draft=(label,body)=>`mailto:petr@stillma.com?subject=${encodeURIComponent('Kanso Way — Kanso-Link / '+label)}&body=${encodeURIComponent(body)}`;
  const firstOption=c.feedback.options[0];
  return `
<section class="link-hero frame" aria-labelledby="link-title">
  <a class="text-link breadcrumb" href="${esc(homeHref)}#studio">${esc(c.back)}</a>
  <div class="link-hero-heading"><div><p class="eyebrow">${esc(c.eyebrow)}</p><h1 id="link-title">${esc(c.title)}</h1></div><p class="link-lead">${esc(c.lead)}</p></div>
  <div class="link-hero-intro"><p>${esc(c.intro)}</p><nav class="link-section-links" aria-label="${esc(c.title)}"><a class="button" href="#art-editions">${esc(c.moduleCta)}</a><a class="text-link" href="#modules">${esc(c.useCta)}</a></nav></div>
  ${visual('workspace','link-hero-visual',true)}
  <p class="link-concept-note">${esc(c.conceptNote)}</p>
</section>

${studioArt({l,esc,image})}
<section class="link-modules" id="modules" aria-labelledby="modules-title"><div class="frame">
  <div class="section-heading"><div><p class="eyebrow">${esc(c.modules.eyebrow)}</p><h2 id="modules-title">${esc(c.modules.title)}</h2></div><p class="section-intro">${esc(c.modules.intro)}</p></div>
  <div data-tabs="modules" data-scroll-target="modules" class="link-module-explorer">
    <div class="tab-list link-tabs module-tabs" role="tablist" aria-label="${esc(c.modules.title)}">${c.modules.items.map((m,i)=>`<button role="tab" id="module-${m.id}" data-hash="module-${m.id}" aria-controls="module-panel-${m.id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><span class="tab-number" aria-hidden="true">0${i+1}</span><span>${esc(m.name)}</span><span class="tab-description">${esc(m.title)}</span></button>`).join('')}</div>
    ${c.modules.items.map((m,i)=>`<div id="module-panel-${m.id}" class="link-module-panel" role="tabpanel" aria-labelledby="module-${m.id}" tabindex="0" ${i?'hidden':''}>${visual(['art','change','detail'][i])}<div class="link-module-copy"><p class="eyebrow">0${i+1} / ${esc(m.name)}</p><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p><p class="link-module-state">${esc(m.stage)}</p></div></div>`).join('')}
  </div>
</div></section>

<section class="link-use-cases frame" id="use-cases" aria-labelledby="use-title">
  <div class="section-heading"><div><p class="eyebrow">${esc(c.scenes.eyebrow)}</p><h2 id="use-title">${esc(c.scenes.title)}</h2></div><p class="section-intro">${esc(c.scenes.intro)}</p></div>
  <div data-tabs="scenes" data-scroll-target="use-cases" class="link-scene-explorer">
    <div class="tab-list link-tabs scene-tabs" role="tablist" aria-label="${esc(c.scenes.tabLabel)}">${c.scenes.items.map((s,i)=>`<button role="tab" id="scene-${s.id}" data-hash="scene-${s.id}" data-mail-label="${esc(s.mailLabel)}" data-studio-topic="${esc(s.id)}" aria-controls="scene-panel-${s.id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><span class="tab-number" aria-hidden="true">0${i+1}</span><span>${esc(s.title)}</span></button>`).join('')}</div>
    ${c.scenes.items.map((s,i)=>`<div id="scene-panel-${s.id}" class="link-scene-panel" role="tabpanel" aria-labelledby="scene-${s.id}" tabindex="0" ${i?'hidden':''}>${visual(['workspace','compact','evening'][i])}<div class="link-scene-copy"><p class="eyebrow">0${i+1} / KANSO-LINK</p><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><ul>${s.parts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="text-link" href="#studio-feedback">${esc(c.feedback.cta)}</a></div></div>`).join('')}
  </div>
</section>

<section class="link-making frame" aria-labelledby="making-title"><div class="link-materials">
  <div><p class="eyebrow">${esc(c.materials.eyebrow)}</p><h2 id="making-title">${esc(c.materials.title)}</h2><p class="link-making-intro">${esc(c.materials.intro)}</p><a class="text-link" href="${esc(journalHref)}">${esc(c.exchange.title)}</a></div>
  <div class="link-material-list">${c.materials.items.map((m,i)=>`<div><span class="material-number" aria-hidden="true">0${i+1}</span><div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div></div>`).join('')}</div>
</div><div class="link-exchange"><div><p class="eyebrow">${esc(c.exchange.eyebrow)}</p><p>${esc(c.exchange.body)}</p></div><ol>${c.exchange.steps.map((s,i)=>`<li><span aria-hidden="true">0${i+1}</span><p>${esc(s)}</p></li>`).join('')}</ol></div></section>

${studioTeaser({l,esc,image})}
<section class="link-feedback" id="studio-feedback" aria-labelledby="feedback-title"><div class="frame interest-layout"><div><p class="eyebrow">${esc(c.feedback.eyebrow)}</p><h2 id="feedback-title">${esc(c.feedback.title)}</h2><p>${esc(c.feedback.body)}</p></div><div class="interest-controls"><label for="studio-topic">${esc(c.feedback.label)}</label><select id="studio-topic" data-studio-topic>${c.feedback.options.map((o,i)=>`<option value="${esc(o.value||c.scenes.items[i]?.id||'other')}" data-mail-label="${esc(o.label)}" data-mail-body="${esc(o.body)}">${esc(o.label)}</option>`).join('')}</select><a class="button" data-studio-link href="${esc(draft(firstOption.label,firstOption.body))}">${esc(c.feedback.cta)}</a><p class="mail-note">${esc(c.feedback.note)}</p><a class="interest-email" href="mailto:petr@stillma.com">petr@stillma.com</a></div></div></section>

<dialog class="lightbox link-lightbox" aria-label="${esc(c.gallery.title)}"><div class="lightbox-head"><span>Kanso-Link</span><button data-lightbox-close aria-label="${esc(c.gallery.close)}">${esc(c.gallery.close)}<span class="close-symbol" aria-hidden="true"></span></button></div>${image(l,assets.workspace[0],assets.workspace[1],'data-lightbox-image width="1536" height="1024" loading="lazy"')}<div class="lightbox-bottom"><p data-lightbox-caption>${esc(assets.workspace[2])}</p><div class="lightbox-controls"><button data-lightbox-prev aria-label="${esc(c.gallery.prev)}">←</button><span data-lightbox-count aria-live="polite" aria-atomic="true">1 / 6</span><button data-lightbox-next aria-label="${esc(c.gallery.next)}">→</button></div></div></dialog>
<noscript><style>.link-module-panel[hidden],.link-scene-panel[hidden]{display:grid!important}.link-tabs{display:none}.link-module-panel,.link-scene-panel{margin-top:3rem}.link-feedback label,.link-feedback select,.link-feedback [data-studio-link]{display:none}</style></noscript>
`;
}
