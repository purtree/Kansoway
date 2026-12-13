const detailCopy = {
  cs: {
    back: 'Zpět na Kanso Way',
    piecesTitle: 'Tři kusy. Každý pro něco jiného.',
    pieceQuantity: '1 kus v sadě',
    setLabel: 'Towel Set · obsah připravované sady',
    setWhy: 'Proč spolu',
    interest: 'Napsat nám o Dropu 001',
    interestHint: 'Zájem je nezávazný. Nejde o objednávku ani rezervaci.',
    imageAlt: 'Ilustrační materiálová studie tří bavlněných ručníků: velký přehozený přes lavici, střední a malý složené vedle něj.',
    imageNote: 'Finální výběr a jeho fotografie teprve připravujeme.',
    careLabel: 'Používání a péče',
    careTitle: 'Co musí fungovat v běžné koupelně.',
    careIntro: 'Při výběru vzorků nás zajímá každodenní použití. Přesné složení, rozměry a pokyny k péči zveřejníme u konečného výběru.',
    criteria: [
      ['Savost při použití', 'Jak látka přebírá vodu při běžném osušení.'],
      ['Schnutí na háčku', 'Jak se vzorek chová zavěšený tak, jak ručníky běžně používáme doma.'],
      ['Stav po praní', 'Změny rozměrů, omaku a švů po opakovaných pracích cyklech podle pokynů výrobce.'],
    ],
    careLink: 'Co od ručníku čekáme',
    journalFile: 'rucnik.html',
    more: 'Prozkoumat celý Kanso Way',
  },
  en: {
    back: 'Back to Kanso Way',
    piecesTitle: 'Three pieces. Three everyday uses.',
    pieceQuantity: '1 piece in the set',
    setLabel: 'Towel Set · proposed contents',
    setWhy: 'Why they belong together',
    interest: 'Enquire about Drop 001',
    interestHint: 'An enquiry is non-binding. It is not an order or a reservation.',
    imageAlt: 'An illustrative study of three cotton towels: a large towel draped over a bench, with a folded medium and small towel beside it.',
    imageNote: 'The final selection and its photographs are still to come.',
    careLabel: 'Use and care',
    careTitle: 'What needs to work in an ordinary bathroom.',
    careIntro: 'Everyday use guides how we assess samples. We will publish the exact composition, dimensions and care instructions with the final selection.',
    criteria: [
      ['Absorbency in use', 'How the fabric takes up water when you dry yourself.'],
      ['Drying on a hook', 'How a sample behaves when hung the way towels are normally used at home.'],
      ['After washing', 'Changes in dimensions, feel and seams after repeated wash cycles following the maker’s care instructions.'],
    ],
    careLink: 'What we expect from a towel',
    journalFile: 'towel.html',
    more: 'Explore Kanso Way',
  },
  de: {
    back: 'Zurück zu Kanso Way',
    piecesTitle: 'Drei Teile. Drei Aufgaben im Alltag.',
    pieceQuantity: '1 Stück im Set',
    setLabel: 'Towel Set · geplanter Inhalt',
    setWhy: 'Warum sie zusammenpassen',
    interest: 'Interesse an Drop 001 mitteilen',
    interestHint: 'Eine Anfrage ist unverbindlich. Sie ist keine Bestellung oder Reservierung.',
    imageAlt: 'Illustrative Materialstudie dreier Baumwolltücher: ein großes Tuch über einer Bank, daneben ein gefaltetes mittleres und kleines Tuch.',
    imageNote: 'Die endgültige Auswahl und ihre Fotografien werden noch vorbereitet.',
    careLabel: 'Gebrauch und Pflege',
    careTitle: 'Was im normalen Badezimmer funktionieren muss.',
    careIntro: 'Der tägliche Gebrauch leitet unsere Beurteilung der Muster. Die genaue Zusammensetzung, Maße und Pflegehinweise veröffentlichen wir mit der endgültigen Auswahl.',
    criteria: [
      ['Saugfähigkeit im Gebrauch', 'Wie der Stoff beim Abtrocknen Wasser aufnimmt.'],
      ['Trocknen am Haken', 'Wie sich ein Muster verhält, wenn es wie ein gewöhnliches Handtuch zu Hause aufgehängt wird.'],
      ['Nach dem Waschen', 'Veränderungen von Maßen, Griff und Nähten nach mehreren Waschgängen gemäß den Pflegehinweisen des Herstellers.'],
    ],
    careLink: 'Was wir von einem Handtuch erwarten',
    journalFile: 'handtuch.html',
    more: 'Kanso Way entdecken',
  },
};

/**
 * Render the body of the prepared Drop 001 detail page.
 * The owner supplies the shared page shell and the existing image(l, ...) helper.
 * Contact links open a real email draft for this drop; no order is submitted.
 */
export function offerPage({t, e, l, b, esc, breaks, image, mail, homeHref}) {
  const c = detailCopy[l];
  if (!c) throw new Error(`Unsupported offer language: ${l}`);
  const set = e.packages.items.find(item => item.id === 'towel-set');
  if (!set || e.drop.sizes.length !== 3 || set.components.length !== 3) {
    throw new Error('Drop 001 requires a towel-set package and exactly three components.');
  }
  const interestHref = mail(l, 'Drop 001');
  const journalHref = `./${c.journalFile}`;

  return `
<article class="article frame offer-page" aria-labelledby="offer-title">
  <a class="text-link breadcrumb" href="${esc(homeHref)}">${esc(c.back)}</a>
  <header class="offer-header">
    <div class="article-heading">
      <p class="eyebrow">${esc(e.drop.eyebrow)}</p>
      <h1 id="offer-title">${breaks(e.drop.detailTitle || e.drop.title)}</h1>
      <p>${esc(e.drop.intro)}</p>
    </div>
    <p class="state-label offer-state">${esc(e.drop.status)}</p>
  </header>

  <figure class="article-image offer-image">
    ${image(l, 'towel-set-study.webp', c.imageAlt, 'width="1536" height="1024" fetchpriority="high" decoding="async"')}
    <figcaption>${esc(t.studyCaption)}. ${esc(c.imageNote)}</figcaption>
  </figure>

  <div class="offer-layout">
    <section class="offer-selection" aria-labelledby="offer-pieces-title">
      <h2 id="offer-pieces-title">${esc(c.piecesTitle)}</h2>
      <p class="offer-intro">${esc(e.drop.detailText)}</p>
      <ul class="offer-pieces">
        ${e.drop.sizes.map(piece => `<li class="offer-piece">
          <div class="offer-piece-heading"><h3>${esc(piece.name)}</h3><span>${esc(c.pieceQuantity)}</span></div>
          <p>${esc(piece.use)}</p>
        </li>`).join('')}
      </ul>
      <p class="offer-note">${esc(e.drop.note)}</p>
    </section>

    <aside class="offer-summary" aria-labelledby="offer-set-title">
      <p class="eyebrow">${esc(c.setLabel)}</p>
      <h2 id="offer-set-title">${esc(set.name)}</h2>
      <p>${esc(set.description)}</p>
      <ul class="offer-components">${set.components.map(component => `<li>${esc(component)}</li>`).join('')}</ul>
      <h3>${esc(c.setWhy)}</h3>
      <p>${esc(set.reason)}</p>
      <a class="button" href="${esc(interestHref)}">${esc(c.interest)}</a>
      <p class="offer-note">${esc(c.interestHint)}</p>
    </aside>
  </div>

  <section class="offer-care" aria-labelledby="offer-care-title">
    <p class="eyebrow">${esc(c.careLabel)}</p>
    <h2 id="offer-care-title">${esc(c.careTitle)}</h2>
    <p class="offer-intro">${esc(c.careIntro)}</p>
    <div class="offer-criteria">${c.criteria.map(([title, text]) => `<div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('')}</div>
    <a class="text-link" href="${esc(journalHref)}">${esc(c.careLink)}</a>
  </section>

  <section class="offer-preorder" aria-labelledby="offer-preorder-title">
    <p class="eyebrow">${esc(e.preorder.eyebrow)}</p>
    <h2 id="offer-preorder-title">${breaks(e.preorder.title)}</h2>
    <p class="offer-intro">${esc(e.preorder.intro)}</p>
    <div class="offer-steps">${e.preorder.steps.map(step => `<div><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></div>`).join('')}</div>
    <p class="offer-preorder-status">${esc(e.preorder.status)}</p>
    <div class="offer-actions"><a class="button" href="${esc(interestHref)}">${esc(c.interest)}</a><a class="text-link" href="${esc(homeHref)}">${esc(c.more)}</a></div>
    <p class="offer-note">${esc(e.preorder.mailNote)}</p>
  </section>
</article>`;
}
