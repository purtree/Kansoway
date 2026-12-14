import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import path from 'node:path';
import {articles} from './journal-data.mjs';
import {editorialUI} from './editorial-ui.mjs';
function run(){
  const locales=Object.fromEntries(['cs','en','de'].map(l=>[l,['index','drop-001','kanso-link',editorialUI[l].aboutSlug,editorialUI[l].journalSlug,...articles[l].map(a=>a.slug)].map(slug=>(l==='cs'?'':l+'/')+slug+'.html')]));
  const expected=Object.values(locales).flat();
  const actual=[];
  const walk=(dir)=>{for(const entry of readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else if(entry.name.endsWith(".html"))actual.push(path.relative("dist",p).split(path.sep).join("/"));}};
  walk("dist");
  assert.deepEqual(actual.sort(),expected.slice().sort(),"Expected exactly 39 generated HTML pages.");
  let linkCount=0;
  let referenceCount=0;
  const pages={};
  for(const [lang,files] of Object.entries(locales)){
    for(const file of files){
      const html=readFileSync(path.join("dist",file),"utf-8");
      assert(html.includes(`<html lang="${lang}"`),`Wrong language on ${file}`);
      assert(html.match(/<h1(?:\s[^>]*)?>/g)?.length===1,`Expected one H1 in ${file}`);
      const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
      assert(new Set(ids).size===ids.length,`Duplicate ID in ${file}`);
      const idSet=new Set(ids);
      for(const match of html.matchAll(/\s(?:aria-controls|aria-labelledby|data-scroll-target)="([^"]+)"/g)){
        for(const ref of match[1].split(/\s+/))if(ref)assert(idSet.has(ref.replace(/^#/,"")),`Missing ARIA reference ${ref} in ${file}`);
        referenceCount++;
      }
      for(const m of html.matchAll(/\s(?:href|src|data-gallery-src)="([^"]+)"/g)){
        const value=m[1].replace(/&amp;/g,"&");
        let u;
        try{u=new URL(value,`https://www.kansoway.com/${file}`);}catch{continue;}
        if(!["https:","http:"].includes(u.protocol)||u.hostname!=="www.kansoway.com")continue;
        const rel=decodeURIComponent(u.pathname).replace(/^\/+/,"")||"index.html";
        assert(!rel.startsWith("../")&&existsSync(path.join("dist",rel)),`Broken local reference ${value} on ${file}`);
        if(u.hash&&rel.endsWith(".html")){
          const htmlTarget=readFileSync(path.join("dist",rel),"utf-8");
          const targetId=decodeURIComponent(u.hash.slice(1));
          assert(htmlTarget.includes(`id="${targetId}"`),`Missing hash ${targetId} on ${rel}`);
        }
        linkCount++;
      }
      for(const x of html.matchAll(/<img\b[^>]*>/g))assert(/\balt="[^"]*"/.test(x[0]),`Image missing alt on ${file}`);
      const gallery=new Map();
      for(const tag of html.matchAll(/<button\b[^>]*data-lightbox-open[^>]*>/g)){
        const id=tag[0].match(/data-gallery-id="([^"]+)"/)?.[1];
        const source=tag[0].match(/data-gallery-src="([^"]+)"/)?.[1];
        assert(id&&source,`Missing gallery metadata in ${file}`);
        assert(!gallery.has(id)||gallery.get(id)===source,`Gallery ID opens two images in ${file}: ${id}`);
        gallery.set(id,source);
      }
      for(const json of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(json[1]);
      assert(!html.includes('>undefined<')&&!html.includes('[object Object]'),`Unrendered content in ${file}`);
      pages[file]=html;
    }
  }
  for(const lang of Object.keys(locales)){
    const file=lang==="cs"?"kanso-link.html":lang+"/kanso-link.html";
    const html=pages[file];
    assert(html.includes('id="art-editions"')&&html.includes('id="interface"')&&html.includes('id="compositions"'),`Studio sections missing in ${file}`);
    const tabs=[...html.matchAll(/role="tab"\s+id="module-([^"]+)"/g)].map(x=>x[1]);
    assert.deepEqual(tabs,["art","gallery","tray","stand","pen","blank"],`Six-module order mismatch ${file}`);
    for(const tab of tabs)assert(html.includes(`id="module-panel-${tab}"`),`Panel missing for ${tab}`);
    assert(html.includes('data-studio-topic')&&html.includes('data-studio-link'),`Studio contact action missing: ${file}`);
    assert(!/bez elektřiny|bez napájení|bez proudu|unpowered|no power needed|ohne strom/i.test(html),`Technical-deficit framing in ${file}`);
    assert(html.includes('kanso-module-art.svg')&&html.includes('kanso-interface-study.svg'),`Studio visuals missing ${file}`);
  }
  for(const lang of Object.keys(locales)){
    const prefix=lang==='cs'?'':lang+'/';
    const index=pages[prefix+editorialUI[lang].journalSlug+'.html'];
    assert(index.includes('data-journal-query')&&index.includes('data-journal-empty'),`Journal controls missing: ${lang}`);
    assert.equal([...index.matchAll(/data-journal-card/g)].length,8,`Journal must contain all 8 articles: ${lang}`);
    const about=pages[prefix+editorialUI[lang].aboutSlug+'.html'];
    assert(about.includes('id="mission-title"')&&about.includes('id="motto"')&&about.includes('id="selection"'),`Brand story incomplete: ${lang}`);
    for(const a of articles[lang]){
      assert(a.sections.length>=4&&a.sections.every(s=>s.title&&s.paragraphs?.length),`Incomplete article ${lang}/${a.id}`);
      if(['kanso','slow','attention','less','art'].includes(a.id))assert(a.wordCount>450,`Lifestyle article is too thin: ${lang}/${a.id}`);
      for(const id of a.related||[])assert(articles[lang].some(b=>b.id===id),`Missing related article ${lang}/${a.id} -> ${id}`);
    }
  }
  for(const file of ["dist/assets/kanso-system-gallery.svg","dist/assets/kanso-interface-study.svg","dist/assets/kanso-art-inserts-study.svg","dist/assets/kanso-module-art.svg","dist/assets/kanso-module-gallery.svg","dist/assets/kanso-module-tray.svg","dist/assets/kanso-module-stand.svg","dist/assets/kanso-module-pen.svg","dist/assets/kanso-module-blank.svg"]){
    const svg=readFileSync(file,"utf-8");
    assert(svg.includes("<svg")&&svg.includes("</svg>")&&!svg.includes("undefined"),`Potentially invalid graphic ${file}`);
  }
  console.log(`SMOKE PASS: ${expected.length} pages, 3 locales, 6 consistent interchangeable modules, ${linkCount} internal links/assets, ${referenceCount} ARIA references, nine core SVG studies.`);
}
run();
