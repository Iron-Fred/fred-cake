import {catalog} from '../catalog';
import {imagesFor,origin,urlFor} from '../seo';

export const dynamic='force-dynamic';
const escapeXml=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export async function GET(){
  try {
    const entries=await catalog();
    const urls=entries.map(item=>{
      const images=imagesFor(item).map(url=>
        '<image:image><image:loc>'+escapeXml(url)+'</image:loc></image:image>').join('');
      return '<url><loc>'+escapeXml(urlFor(item))+'</loc>'+images+'</url>';
    });
    const body='<?xml version="1.0" encoding="UTF-8"?>'+
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+
      '<url><loc>'+origin+'/</loc></url>'+urls.join('')+'</urlset>';
    return new Response(body,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store'}});
  } catch {
    return new Response('Sitemap temporairement indisponible.',{status:503,headers:{'Cache-Control':'no-store'}});
  }
}
