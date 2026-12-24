import {env} from 'cloudflare:workers';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const id=new URL(request.url).searchParams.get('id')||'';
 if(!/^new-[0-9a-f-]{36}$/.test(id)||!env.BUCKET)return new Response('Introuvable',{status:404});
 const object=await env.BUCKET.get('creations/'+id+'.jpg');
 if(!object)return new Response('Introuvable',{status:404});
 return new Response(object.body,{headers:{'Content-Type':'image/jpeg','Content-Length':String(object.size),'Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff'}});
}
