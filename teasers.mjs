const home = {
  "cs": {
    "kicker": "STUDIO / ART & OBJECTS",
    "headline": "Váš stůl jako malá galerie.",
    "lead": "Kanso-Link spojuje autorské výměnné moduly s doplňky, které používáte každý den. Jeden dřevěný základ, jeden způsob uchycení — a sestava, kterou můžete měnit podle sebe.",
    "artKicker": "KANSO-LINK × ART",
    "artTitle": "Vyměnit motiv. Zachovat základ.",
    "artText": "Gravírované a reliéfní Art Plates patří do stejného rastru jako Tray, Stand nebo držák pera.",
    "artAlt": "Tři návrhy modulárních hliníkových Art Plates s rytinami a reliéfy.",
    "cta": "Prohlédnout Art Plates a moduly",
    "note": "Návrhové studie · kolekci připravujeme",
    "labels": [
      "Art Plate",
      "Gallery Dock",
      "Tray",
      "The Blank"
    ]
  },
  "en": {
    "kicker": "STUDIO / ART & OBJECTS",
    "headline": "A small gallery on your desk.",
    "lead": "Kanso-Link brings interchangeable art modules and useful everyday accessories together. One wooden base, one fitting system and a composition you can change over time.",
    "artKicker": "KANSO-LINK × ART",
    "artTitle": "Change the artwork. Keep the base.",
    "artText": "Engraved and relief Art Plates fit the same modular grid as Tray, Stand and Pen Cradle.",
    "artAlt": "Three proposed aluminium Art Plates with engraved and relief patterns.",
    "cta": "Explore Art Plates and modules",
    "note": "Design studies · collection in development",
    "labels": [
      "Art Plate",
      "Gallery Dock",
      "Tray",
      "The Blank"
    ]
  },
  "de": {
    "kicker": "STUDIO / ART & OBJECTS",
    "headline": "Eine kleine Galerie auf Ihrem Schreibtisch.",
    "lead": "Kanso-Link verbindet austauschbare Kunstmodule mit nützlichem Zubehör. Eine Holzbasis, ein Befestigungssystem und eine Zusammenstellung, die sich verändern lässt.",
    "artKicker": "KANSO-LINK × ART",
    "artTitle": "Das Motiv wechseln. Die Basis behalten.",
    "artText": "Gravierte und reliefartige Art Plates passen in dasselbe Raster wie Tray, Stand oder Pen Cradle.",
    "artAlt": "Drei Entwürfe von Aluminium-Art-Plates mit Gravuren und Reliefs.",
    "cta": "Art Plates und Module entdecken",
    "note": "Designstudien · Kollektion in Entwicklung",
    "labels": [
      "Art Plate",
      "Gallery Dock",
      "Tray",
      "The Blank"
    ]
  }
};
export function homeTeaser({l,esc,image,studioHref}){
  const c=home[l];
  if(!c)throw new Error('Unsupported home teaser locale: '+l);
  return `<section class="kw-editorial" id="studio-next" aria-labelledby="kw-editorial-title"><div class="frame kw-editorial-layout">
    <div class="kw-editorial-copy"><p class="eyebrow">${esc(c.kicker)}</p><h2 id="kw-editorial-title">${esc(c.headline)}</h2><p class="kw-editorial-lead">${esc(c.lead)}</p>
      <a class="text-link" href="${esc(studioHref)}#modules">${esc(c.cta)}</a><p class="kw-editorial-note">${esc(c.note)}</p></div>
    <a class="kw-art-feature" href="${esc(studioHref)}#art-editions" aria-label="${esc(c.artTitle)}">
    ${image(l,'kanso-art-inserts-study.svg',c.artAlt,'width="1500" height="960" loading="lazy" decoding="async"')}
    <span class="kw-art-feature-caption"><span class="eyebrow">${esc(c.artKicker)}</span><strong>${esc(c.artTitle)}</strong><span>${esc(c.artText)}</span></span></a>
    <div class="kw-editorial-track">${c.labels.map((label,i)=>`<span><b>0${i+1}</b>${esc(label)}</span>`).join('')}</div>
  </div></section>`;
}
