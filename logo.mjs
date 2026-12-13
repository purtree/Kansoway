// Drawn as print-ready outlines; no font download or abstract symbol.
const shapes = {
 K:'M0 0h3v8l7-8h4L6.5 9.1 14.8 19H11l-8-9v9H0Z',
 A:'M6 0h3l6 19h-3l-1.6-5H4.4l-1.6 5H0Zm-.75 11.4h4.35l-2.2-7.1Z',
 N:'M0 0h3.1l8.4 13.7V0h3v19h-3L3 5.3V19H0Z',
 S:'M7.6 0c2.4 0 4.7.7 6.1 2.4l-1.8 2c-1.3-1.2-2.7-1.8-4.4-1.8-2 0-3.3 1-3.3 2.5 0 1.4 1 2 3.9 2.8 4 .9 6.2 2.1 6.2 5.6 0 3.3-2.7 5.5-6.9 5.5-3 0-5.8-1-7.4-3l1.8-2.2c1.5 1.6 3.5 2.5 5.8 2.5 2.4 0 3.7-1 3.7-2.6 0-1.4-.9-2.1-4-2.9-4-1-6.1-2.3-6.1-5.6C1.2 2 3.9 0 7.6 0Z',
 O:'M8.2 0c5 0 8.2 3.8 8.2 9.5S13.2 19 8.2 19 0 15.2 0 9.5 3.2 0 8.2 0Zm0 2.8C5 2.8 3 5.4 3 9.5s2 6.7 5.2 6.7 5.2-2.6 5.2-6.7-2-6.7-5.2-6.7Z',
 W:'M0 0h3.2l3.3 14.2L10.3 0h3l3.9 14.2L20.4 0h3.1l-4.9 19h-3L11.8 5.4 8 19H5Z',
 Y:'M0 0h3.5L8 8.3 12.5 0h3.3L9.4 11.3V19h-3v-7.7Z',
};
const path = (c,x)=>'<path d="'+shapes[c]+'" transform="translate('+x+' 0)"/>';
export const letters = [['K',0],['A',18],['N',36.5],['S',55],['O',72.5],['W',100],['A',126],['Y',143]].map(([c,x])=>path(c,x)).join('');
export const wordmark = '<span class="brand-copy"><svg class="brand-word" aria-hidden="true" viewBox="0 0 159 19" width="159" height="19" fill="currentColor" fill-rule="evenodd">'+letters+'</svg><span>BY STILLMA</span></span>';
export const logoFile = (dark=false) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 191 67" role="img" aria-label="Kanso Way by STILLMA"><g fill="'+(dark?'#f6f3eb':'#242823')+'" fill-rule="evenodd" transform="translate(16 14)">'+letters+'<text x="0" y="39" font-family="Arial,sans-serif" font-size="8.5" font-weight="700" letter-spacing="2.15">BY STILLMA</text></g></svg>\n';
export const iconFile = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="6" fill="#263b44"/><g fill="#f6f3eb" transform="translate(8 20) scale(1.17)">'+path('K',0)+path('W',17)+'</g></svg>\n';
