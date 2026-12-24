import {env} from 'cloudflare:workers';
import {photo,photosFor} from '../creations';
import {getPhotoSets} from '../photo-store';
export const dynamic='force-dynamic';
const origin='https://fredcake.fr';
const xml=(value:string)=>value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
export async function GET(){
 try{
  if(!env.DB)throw Error();
  const {results}=await env.DB.prepare('SELECT id,title,category,comment,created_at FROM uploaded_creations ORDER BY created_at DESC LIMIT 50').all<{id:string;title:string;category:string;comment:string;created_at:string}>();
  const sets=await getPhotoSets();
  const entries=results.filter(r=>Number.isFinite(Date.parse(r.created_at))).map(r=>{
   const link=origin+'/#'+encodeURIComponent(r.id);
   const img=origin+photo(photosFor(r.id,sets)[0]);
   return '<item><title>'+xml(r.title)+'</title><link>'+xml(link)+'</link><guid isPermaLink="true">'+xml(link)+'</guid><pubDate>'+new Date(r.created_at).toUTCString()+'</pubDate><category>'+xml(r.category)+'</category><description>'+xml(r.comment||'Découvrez cette nouvelle création de Fred’s cake.')+'</description><media:content url="'+xml(img)+'" type="image/jpeg" medium="image"/><media:thumbnail url="'+xml(img)+'"/></item>';
  }).join('');
  return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>Fred’s cake – Nouvelles créations</title><link>'+origin+'</link><description>Les nouvelles créations gourmandes de Fred’s cake.</description><language>fr</language><atom:link href="'+origin+'/rss.xml" rel="self" type="application/rss+xml"/>'+entries+'</channel></rss>',{headers:{'Content-Type':'application/rss+xml; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
 }catch{return new Response('Flux temporairement indisponible.',{status:503,headers:{'Cache-Control':'no-store'}});}
}
