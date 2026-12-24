// Run against a local preview with D1 initialized. Read-only.
import assert from 'node:assert/strict';

const base = new URL(process.argv[2] || 'http://127.0.0.1:5173');
const origin = 'https://fredcake.fr';
const get = async (path, status=200) => {
  const response = await fetch(new URL(path,base), {redirect:'manual'});
  assert.equal(response.status,status,path);
  return response;
};
const html = async path => (await get(path)).text();
const graph = source => JSON.parse(source.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
assert.match(await html('/robots.txt'), /Sitemap: https:\/\/fredcake\.fr\/sitemap\.xml/);
const sitemap = await html('/sitemap.xml');
const home = await html('/');
const entries = graph(home).find(x=>x['@type']==='ItemList').itemListElement;
assert.ok(entries.length>=10);
assert.equal(new Set(entries.map(x=>x.url)).size,entries.length);
assert.equal((sitemap.match(/<loc>/g)||[]).length,entries.length+1);
for(const {url,name} of entries){
  assert.ok(url.startsWith(origin+'/creations/'));
  const path = new URL(url).pathname;
  assert.ok(home.includes('href="'+path+'"'));
  assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
  const page = await html(path);
  assert.ok(page.includes('rel="canonical" href="'+url+'"'));
  assert.ok(page.includes('property="og:image"'));
  const work = graph(page).find(x=>x['@type']==='CreativeWork');
  assert.equal(work.name,name);
  assert.equal(work.url,url);
  for(const image of work.image) assert.ok(sitemap.includes('<image:loc>'+image+'</image:loc>'));
}
await get('/creations/inconnue',404);
const old = await get('/creations/ancien-titre-3607',307);
assert.ok(entries.some(x=>x.url===new URL(old.headers.get('location'),origin).href));
assert.equal((await get('/api/creations')).headers.get('x-robots-tag'),'noindex');
console.log(entries.length+' créations vérifiées');
