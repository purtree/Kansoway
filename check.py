from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from xml.etree import ElementTree
import os

dist = Path('dist').resolve()
public_site = os.environ.get('PUBLIC_SITE') == '1'
preview_origin = 'http://localhost:4173'
assert not public_site or os.environ.get('SITE_ORIGIN'), 'Public check requires SITE_ORIGIN'
origin_parts = urlsplit(os.environ.get('SITE_ORIGIN') or preview_origin)
assert origin_parts.scheme in ('http','https') and origin_parts.netloc and origin_parts.path in ('','/') and not (origin_parts.query or origin_parts.fragment or origin_parts.username or origin_parts.password), 'SITE_ORIGIN must be an absolute HTTP(S) origin without a path, query or credentials'
site_origin = f'{origin_parts.scheme}://{origin_parts.netloc}'

def canonical_url(path):
    relative = path.relative_to(dist).as_posix()
    return site_origin + '/' + ('' if relative == 'index.html' else relative)

def public_file(url):
    parsed = urlsplit(url)
    assert (parsed.scheme,parsed.netloc) == (origin_parts.scheme,origin_parts.netloc) and not (parsed.query or parsed.fragment), f'Wrong public URL: {url}'
    relative = unquote(parsed.path).lstrip('/') or 'index.html'
    target = (dist / relative).resolve()
    assert target.is_relative_to(dist) and target.is_file(), f'Public URL has no local file: {url}'
    return target

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set(); self.links=[]; self.references=[]; self.h1=0; self.lang=''; self.robots=''; self.gallery={}; self.gallery_parts=set(); self.has_lightbox=False
        self.canonicals=[]; self.alternates={}; self.og={}
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='html': self.lang=a.get('lang')
        if tag=='h1': self.h1+=1
        if tag=='meta' and a.get('name')=='robots': self.robots=a.get('content','')
        if tag=='meta' and a.get('property','').startswith('og:'): self.og[a['property']]=a.get('content','')
        if tag=='link' and a.get('rel')=='canonical': self.canonicals.append(a.get('href',''))
        if tag=='link' and a.get('rel')=='alternate' and 'hreflang' in a:
            assert a['hreflang'] not in self.alternates, f'Duplicate alternate: {a["hreflang"]}'
            self.alternates[a['hreflang']]=a.get('href','')
        if 'id' in a:
            assert a['id'] not in self.ids, f'Duplicate ID: {a["id"]}'
            self.ids.add(a['id'])
        if tag=='img': assert 'alt' in a, 'Image needs an explicit alt attribute'
        self.links += [urlsplit(a[k]) for k in ('href','src') if k in a]
        self.references += [v for k in ('aria-controls','aria-labelledby') for v in a.get(k,'').split()]
        if a.get('data-scroll-target'): self.references.append(a['data-scroll-target'].lstrip('#'))
        if tag=='dialog' and 'lightbox' in a.get('class','').split(): self.has_lightbox=True
        self.gallery_parts.update(k for k in a if k.startswith('data-lightbox-') and k!='data-lightbox-open')
        if 'data-lightbox-open' in a:
            gallery_id=a.get('data-gallery-id','')
            source=a.get('data-gallery-src','')
            assert gallery_id and source, 'Gallery trigger needs its logical ID and image source'
            assert a.get('data-gallery-alt') and a.get('data-gallery-caption'), 'Gallery image needs alt text and a caption'
            parsed=urlsplit(source)
            assert parsed.path and not parsed.scheme and not parsed.netloc, 'Gallery image must be a local file'
            assert gallery_id not in self.gallery or self.gallery[gallery_id]==source, f'Gallery ID points to different images: {gallery_id}'
            self.gallery[gallery_id]=source
            self.links.append(parsed)

pages={}
for f in dist.rglob('*.html'):
    page=Page(); page.feed(f.read_text()); pages[f]=page
    assert page.h1==1, f'{f}: expected a single main heading'
    assert page.lang in ('cs','en','de'), f
    robots = {token.strip().lower() for token in page.robots.split(',')}
    if public_site:
        assert robots == {'index','follow'}, f'{f}: public indexing metadata missing or blocked'
    else:
        assert 'noindex' in robots, f'{f}: private preview metadata missing'
    assert set(page.references)<=page.ids, (f,set(page.references)-page.ids)
    if page.gallery:
        assert page.has_lightbox, f'{f}: gallery has no dialog'
        required={'data-lightbox-image','data-lightbox-caption','data-lightbox-count','data-lightbox-prev','data-lightbox-next','data-lightbox-close'}
        assert required<=page.gallery_parts, (f,'Missing gallery parts',required-page.gallery_parts)
assert len(pages)==39, f'Unexpected HTML pages: {len(pages)}'
count=0
for f,page in pages.items():
    for link in page.links:
        if link.netloc or link.scheme: continue
        p=(f.parent/unquote(link.path)).resolve() if link.path else f
        assert p.is_relative_to(dist) and p.is_file(), (f,link,p)
        if link.fragment: assert p in pages and unquote(link.fragment) in pages[p].ids,(p,link.fragment)
        count+=1
for f in (dist/'assets').glob('*.svg'): ElementTree.parse(f)
robot_lines = (dist/'robots.txt').read_text().splitlines()
if public_site:
    assert robot_lines == ['User-agent: *','Allow: /',f'Sitemap: {site_origin}/sitemap.xml'], 'Public robots.txt is missing or incorrect'
    for f,page in pages.items():
        expected = canonical_url(f)
        assert page.canonicals == [expected], f'{f}: incorrect canonical URL'
        assert page.og.get('og:url') == expected, f'{f}: incorrect og:url'
        assert public_file(page.og.get('og:image','')).is_relative_to(dist/'assets'), f'{f}: OG image is not a local asset'
        assert set(page.alternates) == {'cs','en','de','x-default'}, f'{f}: incomplete language alternates'
        assert page.alternates[page.lang] == expected, f'{f}: self alternate is incorrect'
        assert page.alternates['x-default'] == page.alternates['cs'], f'{f}: x-default must point to Czech'
        for language,url in page.alternates.items():
            target = public_file(url)
            assert target in pages and pages[target].lang == ('cs' if language=='x-default' else language), f'{f}: wrong alternate language target'
            assert pages[target].canonicals == [url] and pages[target].alternates == page.alternates, f'{f}: non-canonical or non-reciprocal alternate'
    ns = {'s':'http://www.sitemaps.org/schemas/sitemap/0.9','x':'http://www.w3.org/1999/xhtml'}
    sitemap = ElementTree.parse(dist/'sitemap.xml').getroot()
    assert sitemap.tag == '{'+ns['s']+'}urlset', 'Invalid sitemap root'
    entries = sitemap.findall('s:url',ns)
    urls = [entry.findtext('s:loc',default='',namespaces=ns) for entry in entries]
    assert len(urls) == len(pages) and set(urls) == {canonical_url(f) for f in pages}, 'Sitemap must contain every canonical URL exactly once'
    for entry,url in zip(entries,urls):
        alternates = entry.findall('x:link',ns)
        assert len(alternates) == 4 and all(item.get('rel')=='alternate' for item in alternates), f'{url}: missing sitemap alternates'
        assert {item.get('hreflang'):item.get('href') for item in alternates} == pages[public_file(url)].alternates, f'{url}: incorrect sitemap alternates'
    for f in dist.rglob('*'):
        if f.is_file() and f.suffix in ('.html','.css','.js','.xml','.txt','.svg','.json'):
            assert preview_origin not in f.read_text(), f'{f}: private preview origin remains in public output'
else:
    assert robot_lines == ['User-agent: *','Disallow: /'], 'Private robots.txt must disallow crawling'
    assert not (dist/'sitemap.xml').exists(), 'Private output must not retain the public sitemap'
print(f'PASS ({"public" if public_site else "private"}): {len(pages)} HTML pages; {count} internal links/assets; heading, language, image, SVG and ARIA references valid.')
if public_site: print(f'Public canonical, Open Graph, language alternates, robots.txt and all {len(pages)} sitemap entries are valid.')
print(f'Static output: {sum(p.stat().st_size for p in dist.rglob("*") if p.is_file()):,} bytes.')
