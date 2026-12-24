'use client';
import {useEffect,useState} from 'react';
import {type Creation,type CreationDetails} from '../creations';
import {toJpeg,photoAccept,photoError,readUploadResponse} from './photo-utils';
import {MAX_PHOTOS} from '../creations';
import {useRef} from 'react';
type DraftPhoto={blob:Blob;url:string};
export default function AddCreation({categories,onAdded,onCancel}:{categories:string[];onAdded:(item:Creation,detail:CreationDetails,photoIds:string[])=>void;onCancel:()=>void}){
 const [title,setTitle]=useState(''),[category,setCategory]=useState(categories[0]),[comment,setComment]=useState('');
 const [images,setImages]=useState<DraftPhoto[]>([]),[status,setStatus]=useState(''),[preparing,setPreparing]=useState(false),[saving,setSaving]=useState(false);
 const urls=useRef(new Set<string>());
 useEffect(()=>()=>{urls.current.forEach(u=>URL.revokeObjectURL(u))},[]);
 async function choose(files:File[]){
  if(!files.length)return;
  if(images.length+files.length>MAX_PHOTOS){setStatus('10 photos maximum. Sélectionnez moins de photos.');return;}
  setPreparing(true);setStatus('');
  const errors:string[]=[];let loaded=0;
  try{for(const file of files){try{setStatus('Préparation de '+file.name+'…');const blob=await toJpeg(file),url=URL.createObjectURL(blob);urls.current.add(url);setImages(old=>[...old,{blob,url}]);loaded++;}catch(e){errors.push(photoError(file,e));}}}
  finally{setPreparing(false);setStatus([loaded?loaded+' photo(s) prête(s).':'',...errors].filter(Boolean).join(' '));}
 }
 function remove(i:number){URL.revokeObjectURL(images[i].url);urls.current.delete(images[i].url);setImages(old=>old.filter((_,k)=>k!==i))}
 function move(i:number,j:number){setImages(old=>{const next=[...old];const [x]=next.splice(i,1);next.splice(j,0,x);return next})}
 async function publish(e:React.FormEvent){e.preventDefault();if(!images.length||!title.trim())return;setSaving(true);setStatus('');try{const f=new FormData();f.append('title',title);f.append('category',category);f.append('comment',comment);images.forEach(x=>f.append('image',x.blob,'creation.jpg'));const r=await fetch('/api/creations',{method:'POST',body:f});const j=await readUploadResponse<{item:Creation;detail:CreationDetails;error?:string;photoIds:string[]}>(r);if(!r.ok||!j.item)throw Error(j.error||'Publication impossible.');onAdded(j.item,j.detail,j.photoIds)}catch(e){setStatus(e instanceof Error?e.message:'Publication impossible.')}finally{setSaving(false)}}
 const busy=preparing||saving;
 return <article className="admin-editor add-creation"><form className="admin-form" onSubmit={publish}><h2>Ajouter une création</h2><label htmlFor="creation-photo">Photos de la pâtisserie ({images.length}/10)</label><div className="photo-management-grid">{images.map((x,i)=><div className="photo-management-card" key={x.url}><img src={x.url} alt={'Photo '+(i+1)}/><small>{i===0?'Photo principale':'Photo '+(i+1)}</small><div className="photo-management-actions">{i>0&&<button type="button" disabled={busy} onClick={()=>move(i,0)}>Principale</button>}<button type="button" disabled={busy||i===0} onClick={()=>move(i,i-1)} aria-label="Déplacer avant">↑</button><button type="button" disabled={busy||i===images.length-1} onClick={()=>move(i,i+1)} aria-label="Déplacer après">↓</button><button type="button" disabled={busy} onClick={()=>remove(i)}>Retirer</button></div></div>)}</div><input id="creation-photo" type="file" accept={photoAccept} multiple onChange={e=>{const input=e.currentTarget,f=Array.from(input.files||[]);void choose(f).finally(()=>{input.value=''})}} disabled={busy||images.length>=MAX_PHOTOS}/><p className="upload-note">{preparing?'Préparation des photos…':'Sélectionnez jusqu’à 10 photos (JPEG, PNG, WebP ou HEIC). Elles sont optimisées automatiquement.'}</p>{status&&!saving&&<p role="status" aria-live="polite" className="admin-status">{status}</p>}<label htmlFor="new-title">Nom de la pâtisserie</label><input id="new-title" value={title} onChange={e=>setTitle(e.target.value)} required maxLength={120} disabled={saving} placeholder="Ex. Tarte au chocolat"/><label htmlFor="new-category">Catégorie</label><select id="new-category" value={category} onChange={e=>setCategory(e.target.value)} disabled={saving}>{categories.map(c=><option key={c}>{c}</option>)}</select><label htmlFor="new-comment">Commentaire (facultatif)</label><textarea id="new-comment" value={comment} onChange={e=>setComment(e.target.value)} maxLength={2500} rows={5} disabled={saving} placeholder="Composition, saveurs, histoire de la création…"/><div className="admin-help"><span>Visible dans la galerie dès publication.</span><span>{comment.length}/2500</span></div><div className="admin-actions"><button className="primary" type="submit" disabled={busy||!images.length||!title.trim()}>{saving?'Publication…':'Publier la création'}</button><button type="button" className="outline" onClick={onCancel} disabled={busy}>Annuler</button></div>{saving&&<p role="status" className="admin-status">Envoi des photos et publication…</p>}</form></article>
}
