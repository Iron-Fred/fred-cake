'use client';
import {useEffect,useState} from 'react';
import {photo} from './creations';
import type {Entry} from './catalog';

type Props = {
  activeItem: Entry;
  start?: number;
  close?: ()=>void;
  change?: (direction:number)=>void;
  previous?: string;
  next?: string;
};

export default function Lightbox({activeItem,start=0,close,change,previous,next}: Props){
 const activeIds=activeItem.ids;
 const [index,setActivePhoto]=useState(start);
 function dismiss(){
   if(close) close();
   else location.assign('/#'+activeItem.id);
 }
 function navigate(direction:number){
   const target=index+direction;
   if(target>=0 && target<activeIds.length) setActivePhoto(target);
   else if(change) change(direction);
   else location.assign((direction>0?next:previous) || '/');
 }
 useEffect(()=>{
   function listener(e:KeyboardEvent){
     if(e.key==='Escape')dismiss();
     if(e.key==='ArrowRight'){e.preventDefault();navigate(1)}
     if(e.key==='ArrowLeft'){e.preventDefault();navigate(-1)}
   }
   document.addEventListener('keydown',listener);
   return ()=>document.removeEventListener('keydown',listener);
 });
 return <div className="lightbox" role="dialog" aria-modal="true" aria-label={activeItem.title} onClick={dismiss}><button className="close" aria-label="Fermer" onClick={dismiss}>×</button><button className="prev" aria-label="Photo précédente" onClick={e=>{e.stopPropagation();navigate(-1)}}>‹</button><figure onClick={e=>e.stopPropagation()}><img className="lightbox-main" src={photo(activeIds[index])} alt={activeItem.title+' – photo '+(index+1)}/><figcaption>{close?activeItem.title:<h1 style={{display:"inline",font:"inherit",letterSpacing:"inherit"}}>{activeItem.title}</h1>}{activeIds.length>1&&<span className="lightbox-counter"> · {index+1}/{activeIds.length}</span>}{activeIds.length>1&&<div className="lightbox-thumbnails">{activeIds.map((id,i)=><button type="button" className={index===i?'current':''} aria-label={'Voir la photo '+(i+1)} aria-pressed={index===i} key={id} onClick={()=>setActivePhoto(i)}><img src={photo(id)} alt=""/></button>)}</div>}{activeItem.comment&&<p className="lightbox-comment">{activeItem.comment}</p>}</figcaption></figure><button className="next" aria-label="Photo suivante" onClick={e=>{e.stopPropagation();navigate(1)}}>›</button></div>;
}
