import {journal} from './journal.mjs';
import {lifestyleArticles} from './journal-expansion.mjs';
const ids=['towel','details','modularity'];
const assets={kanso:'kanso-editorial-home.webp',slow:'kanso-editorial-morning.webp',attention:'daily-study.webp',less:'bedroom-study.webp',art:'kanso-editorial-art.webp'};
const alts={
  cs:{kanso:'Dřevěný stůl s hrnkem, knihou a lněnou látkou v obytném prostoru.',slow:'Šálek kávy, rozečtená kniha a ruka na stole u okna.',attention:'Ruce skládající bavlněný ručník na dřevěné desce.',less:'Lněný polštář a přehoz v klidném obytném koutě.',art:'Malý kovový reliéf vedle otevřeného skicáře a keramické misky.'},
  en:{kanso:'A wooden table with a cup, a book and linen in a lived-in space.',slow:'A cup of coffee, an open book and a hand on a table by a window.',attention:'Hands folding a cotton towel on a wooden surface.',less:'A linen cushion and throw in a quiet corner of a home.',art:'A small metal relief beside an open sketchbook and a ceramic bowl.'},
  de:{kanso:'Ein Holztisch mit Tasse, Buch und Leinen in einem bewohnten Raum.',slow:'Eine Tasse Kaffee, ein aufgeschlagenes Buch und eine Hand am Tisch beim Fenster.',attention:'Hände falten ein Baumwollhandtuch auf einer Holzplatte.',less:'Ein Leinenkissen und eine Decke in einem ruhigen Wohnbereich.',art:'Ein kleines Metallrelief neben einem offenen Skizzenbuch und einer Keramikschale.'}
};
export const articles=Object.fromEntries(['cs','en','de'].map(l=>{
  const legacy=journal[l].map((a,i)=>({...a,id:ids[i],category:'design',lead:'',sections:a.paragraphs.map(([title,text])=>({title,paragraphs:[text]})),related:i===0?['slow','kanso']:i===1?['art','modularity']:['art','details'],caption:'concept'}));
  const lifestyle=lifestyleArticles[l].map(a=>({...a,summary:a.excerpt,category:['kanso','less'].includes(a.id)?'philosophy':['slow','attention'].includes(a.id)?'life':'design',kind:a.eyebrow||a.category,image:assets[a.id],alt:alts[l][a.id],caption:'editorial'}));
  const list=[...lifestyle,...legacy];
  if(new Set(list.map(a=>a.id)).size!==list.length||new Set(list.map(a=>a.slug)).size!==list.length)throw new Error('Duplicate article ID or slug: '+l);
  for(const a of list){const words=[a.lead,...a.sections.flatMap(s=>[s.title,...s.paragraphs,...(s.list||[])])].join(' ').split(/\s+/).length;a.minutes=Math.max(2,Math.ceil(words/180));a.wordCount=words;}
  return [l,list];
}));
