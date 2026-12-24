'use client';
import {useState} from 'react';
import {photo,MAX_PHOTOS} from '../creations';
import {toJpeg,photoAccept,photoError,readUploadResponse} from './photo-utils';
export default function PhotoManager({id,ids,onChange}:{id:string;ids:string[];onChange:(ids:string[])=>void}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('');
 async function upload(files:File[]){
  if(!files.length)return;
  if(files.length+ids.length>MAX_PHOTOS){setStatus('10 photos maximum.');return;}
  setBusy(true);setStatus('');
  const errors:string[]=[];let loaded=0;
  try{
   for(let i=0;i<files.length;i++){
    setStatus('Ajout de la photo '+(i+1)+'/'+files.length+'…');
    let blob:Blob;try{blob=await toJpeg(files[i]);}catch(e){errors.push(photoError(files[i],e));continue;}const f=new FormData();f.append('id',id);f.append('image',blob,'photo.jpg');
    const r=await fetch('/api/creation-photos',{method:'POST',body:f});const j=await readUploadResponse<{photoIds:string[]}>(r);
    onChange(j.photoIds);loaded++;
   }
   setStatus([loaded?loaded+' photo(s) ajoutée(s).':'',...errors].filter(Boolean).join(' '));
  }catch(e){setStatus(e instanceof Error?e.message:'Ajout impossible.')}finally{setBusy(false)}
 }
 async function change(next:string[]){
  setBusy(true);setStatus('');
  try{const r=await fetch('/api/creation-photos',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,photoIds:next,previous:ids})});const j=await r.json() as {photoIds:string[];error?:string};if(!r.ok)throw Error(j.error);onChange(j.photoIds);setStatus('Galerie mise à jour.')}catch(e){setStatus(e instanceof Error?e.message:'Modification impossible.')}finally{setBusy(false)}
 }
 function move(i:number,j:number){const next=[...ids];const [x]=next.splice(i,1);next.splice(j,0,x);void change(next)}
 return <section className="admin-form photo-manager"><h2>Photos de la création ({ids.length}/10)</h2><p className="upload-note">La première photo représente la création dans la galerie. Les changements sont publiés immédiatement.</p><div className="photo-management-grid">{ids.map((x,i)=><div className="photo-management-card" key={x}><img src={photo(x)} alt={'Photo '+(i+1)}/><small>{i===0?'Photo principale':'Photo '+(i+1)}</small><div className="photo-management-actions">{i>0&&<button type="button" disabled={busy} onClick={()=>move(i,0)}>Principale</button>}<button type="button" aria-label="Déplacer avant" disabled={busy||i===0} onClick={()=>move(i,i-1)}>↑</button><button type="button" aria-label="Déplacer après" disabled={busy||i===ids.length-1} onClick={()=>move(i,i+1)}>↓</button><button type="button" disabled={busy||ids.length===1} onClick={()=>{if(confirm('Retirer cette photo de la galerie ?'))void change(ids.filter(y=>y!==x))}}>Retirer</button></div></div>)}</div><label htmlFor="add-photos">Ajouter des photos</label><input id="add-photos" type="file" accept={photoAccept} multiple disabled={busy||ids.length>=MAX_PHOTOS} onChange={e=>{const input=e.currentTarget,f=Array.from(input.files||[]);void upload(f).finally(()=>{input.value=''})}}/>{status&&<p role="status" className="admin-status">{status}</p>}</section>
}
