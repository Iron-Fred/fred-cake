'use client';
import {useState,useEffect,useSyncExternalStore} from 'react';
import {photo,creationPath} from './creations';
import type {Entry} from './catalog';
import {formUrl} from './newsletter-config';
import Lightbox from './lightbox';
import {instagram} from './social';
function subscribeToUrl(refresh:()=>void){
 window.addEventListener('popstate',refresh);
 return ()=>window.removeEventListener('popstate',refresh);
}
function NewsletterFab(){
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  const grid=document.querySelector('.gallery-grid');
  const videos=document.getElementById('videos');
  if(!grid||!videos||new URLSearchParams(location.search).has('desinscription'))return;
  let inGallery=false, inVideos=false;
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.target===grid)inGallery=entry.isIntersecting;
    if(entry.target===videos)inVideos=entry.isIntersecting;
   }
   setVisible(inGallery&&!inVideos);
  });
  observer.observe(grid);
  observer.observe(videos);
  return ()=>observer.disconnect();
 },[]);
 if(!visible)return null;
 return <a className="newsletter-fab" href={formUrl} target="_blank" rel="noopener noreferrer"
  aria-label="S’abonner à la newsletter sur Brevo (nouvel onglet)">
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
   strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
   <path d="M5 11Q3 7 9 6Q8 3 13 1Q12 4 16 5Q19 6 18 8Q21 9 19 12M9 6q3 1 6 0M6 10q5 1 12-2"/>
   <path d="M2 10v10q0 2 2 2h16q2 0 2-2V10L12 16Z" fill="#ffefd6"/>
   <path d="m3 21 7-6m11 6-7-6"/>
  </svg>
  S’abonner
 </a>;
}
export default function Gallery({allItems,categoryOptions,admin}:{allItems:Entry[];categoryOptions:string[];admin:boolean}){
 const [category,setCategory]=useState('Toutes');
 const [active,setActive]=useState<string|null>(null);
 const [activePhoto,setActivePhoto]=useState(0);
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false),[removed,setRemoved]=useState(false);
 const visible=allItems.filter(x=>category==='Toutes'||x.cat===category);
 useEffect(()=>{const id=location.hash.slice(1);if(id.startsWith('new-')&&allItems.some(x=>x.id===id))document.getElementById(id)?.scrollIntoView()},[allItems]);
 const token=useSyncExternalStore(subscribeToUrl,()=>new URLSearchParams(location.search).get('desinscription')||'',()=>'');
 const unsub=token&&!removed;
 const activeIndex=visible.findIndex(x=>x.id===active);
 const activeItem=visible[activeIndex];
 function navigate(direction:number){
  const next=visible[(activeIndex+direction+visible.length)%visible.length];
  setActive(next.id);setActivePhoto(direction>0?0:next.ids.length-1);
 }
 async function unsubscribe(){setBusy(true);try{const r=await fetch('/api/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})});if(!r.ok)throw Error();setStatus('Votre adresse a été retirée de la liste.');setRemoved(true)}catch{setStatus('Impossible de vous désinscrire pour le moment.')}finally{setBusy(false)}}
 return <>
 <header className="header"><a href="#" className="wordmark"><span>Fred&apos;s <em>cake</em></span></a><nav aria-label="Navigation principale"><a href="#creations">Créations</a><a href="#videos">Vidéos</a><a href="#newsletter">Newsletter</a>{admin&&<a href="/admin">Administration</a>}</nav><a className="nav-cta" href="#newsletter">S’abonner</a></header>
 <main>
 {!activeItem&&<NewsletterFab/>}
 <section className="hero"><div className="hero-copy"><p className="eyebrow"><span/> PÂTISSERIE MAISON</p><h1>La gourmandise,<br/> <em>en création.</em></h1><p className="intro">Des tartes de saison, des entremets et des illusions gourmandes. Un carnet de pâtisserie à partager, au fil des envies et des saveurs.</p><a className="primary" href="#creations">Découvrir mes créations</a></div><div className="hero-photo"><img src={photo('2606')} alt="Tarte aux pêches et framboises, au bord de l’eau"/><div className="hero-caption">Tarte aux fruits <span>Création maison</span></div></div></section>
 <section className="gallery section" id="creations"><div className="section-head"><div><p className="eyebrow">LE CARNET GOURMAND</p><h2>Mes créations</h2></div><p>Un regard sur mes réalisations, des classiques aux créations plus inattendues.</p></div>
 <div className="filters" aria-label="Filtrer les créations">{['Toutes',...categoryOptions.filter(c=>allItems.some(i=>i.cat===c))].map(c=><button key={c} className={category===c?'selected':''} aria-pressed={category===c} onClick={()=>{setCategory(c);setActive(null)}}>{c}</button>)}</div>
 <div className="gallery-grid">{visible.map(x=><a href={creationPath(x)} className="creation" key={x.id} id={x.id} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();setActive(x.id);setActivePhoto(0)}}><div className="photo"><img src={photo(x.ids[0])} alt={x.title} style={{objectPosition:x.pos}} loading="lazy"/>{x.ids.length>1&&<span className="photo-count">{x.ids.length} photos</span>}<span className="zoom" aria-hidden="true">+</span></div><div className="creation-info"><h3>{x.title}</h3><span>{x.cat}</span>{x.comment&&<p className="creation-comment">{x.comment}</p>}</div></a>)}</div>
 </section>
 <section className="video-section section" id="videos"><div className="video-art"><video controls preload="metadata" playsInline poster={photo('3607')} aria-label="Montage vidéo de mes créations"><source src="/creations.mp4" type="video/mp4"/></video></div><div className="video-copy"><p className="eyebrow">DANS LES COULISSES</p><h2>La pâtisserie<br/><em>en mouvement.</em></h2><p>Découvrez un montage de mes créations en images. Les prochaines vidéos montreront aussi les étapes de réalisation.</p><a className="outline" href="#newsletter">Être informé des nouveautés</a></div></section>
 <section className="newsletter" id="newsletter"><div><p className="eyebrow">LA LETTRE GOURMANDE</p><h2>Un peu de douceur<br/>dans votre boîte mail.</h2><p>Recevez les nouvelles créations et les prochaines vidéos de l’atelier.</p></div><div>
 {unsub?<div><p>Souhaitez-vous retirer votre adresse de la newsletter ?</p><button className="primary" onClick={unsubscribe} disabled={busy}>Se désinscrire</button></div>:<div className="newsletter-signup"><a className="primary" href={formUrl} target="_blank" rel="noopener noreferrer">M’inscrire à la newsletter</a><p>Confirmez votre inscription par e-mail. Vous pourrez vous désinscrire à tout moment depuis nos newsletters.</p><small>Le formulaire sécurisé s’ouvre sur Brevo.</small></div>}
 {status&&<p role="status" className="form-message">{status}</p>}
 </div></section>
 </main>
 <footer><a className="wordmark" href="#"><span>Fred&apos;s <em>cake</em></span></a><div className="footer-social">{instagram?<a className="instagram-link" href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Suivre Fred sur Instagram" title="Instagram"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="instagram-gradient" cx="25%" cy="105%" r="120%"><stop offset="0" stopColor="#feda75"/><stop offset=".35" stopColor="#fa7e1e"/><stop offset=".62" stopColor="#d62976"/><stop offset=".83" stopColor="#962fbf"/><stop offset="1" stopColor="#4f5bd5"/></radialGradient></defs><rect width="32" height="32" rx="8" fill="url(#instagram-gradient)"/><rect x="7" y="7" width="18" height="18" rx="5.5" stroke="white" strokeWidth="2" fill="none"/><circle cx="16" cy="16" r="4.25" fill="none" stroke="white" strokeWidth="2"/><circle cx="21.5" cy="10.5" r="1.25" fill="white"/></svg></a>:<span>Instagram · profil à venir</span>}<span className="youtube-placeholder" role="img" aria-label="YouTube, bientôt disponible" title="YouTube – bientôt disponible"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="6" width="30" height="20" rx="6" fill="#ff0033"/><path d="M13 11.5 L22 16 L13 20.5 Z" fill="#fff"/></svg></span><a href="#newsletter">Newsletter</a><a href="/confidentialite">Confidentialité</a></div><span className="copyright">© {new Date().getFullYear()} Fred&apos;s cake</span></footer>
 {activeItem&&<Lightbox key={activeItem.id} activeItem={activeItem} start={activePhoto} close={()=>setActive(null)} change={navigate}/>}
 </>;
}
