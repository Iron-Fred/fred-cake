import {env} from 'cloudflare:workers';
export async function POST(request:Request){
 try{
  const {token}=await request.json() as {token:unknown};
  if(typeof token!=='string'||!env.DB)return Response.json({error:'Lien invalide.'},{status:400});
  const contact=await env.DB.prepare('SELECT email FROM subscribers WHERE token=?').bind(token).first<{email:string}>();
  if(contact){await env.DB.prepare('DELETE FROM subscribers WHERE token=?').bind(token).run();}
  return Response.json({ok:true});
 }catch{return Response.json({error:'Une erreur est survenue.'},{status:500});}
}
