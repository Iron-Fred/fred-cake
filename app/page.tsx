'use client';
import {useState,useEffect} from 'react';
import {items,photo,photosFor,type PhotoSets,categories,type Creation,type CreationDetails} from './creations';
import {formUrl} from './newsletter-config';
const instagram='https://www.instagram.com/frederic.tresalmauroz/';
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
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
   <rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>
  </svg>
  S’abonner
 </a>;
}
export default function Home(){
 const [category,setCategory]=useState('Toutes');
 const [active,setActive]=useState<string|null>(null);
 const [activePhoto,setActivePhoto]=useState(0);
 const [photoSets,setPhotoSets]=useState<PhotoSets>({});
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false),[token,setToken]=useState(''),[unsub,setUnsub]=useState(false);
 const [details,setDetails]=useState<Record<string,CreationDetails>>({});
 const [admin,setAdmin]=useState(false);
 const [extra,setExtra]=useState<Creation[]>([]);
 const [categoryOptions,setCategoryOptions]=useState(categories);
 useEffect(()=>{fetch('/api/creations',{cache:'no-store'}).then(r=>r.ok?r.json() as Promise<{details:Record<string,CreationDetails>;extra:Creation[];photos:PhotoSets;categories:string[];isAdmin:boolean}>:null).then(data=>{if(data){setDetails(data.details||{});setExtra(data.extra||[]);setPhotoSets(data.photos||{});setCategoryOptions(data.categories||categories);setAdmin(data.isAdmin===true)}}).catch(()=>{})},[]);
 const allItems=[...extra,...items].map(x=>({...x,cat:details[x.id]?.cat||x.cat}));
 const visible=allItems.map(x=>({...x,title:details[x.id]?.title||x.title,comment:details[x.id]?.comment||''})).filter(x=>category==='Toutes'||x.cat===category);
 useEffect(()=>{const id=location.hash.slice(1);if(id.startsWith('new-')&&extra.some(x=>x.id===id))document.getElementById(id)?.scrollIntoView()},[extra]);
 useEffect(()=>{const t=new URLSearchParams(location.search).get('desinscription');if(t){setToken(t);setUnsub(true)}},[]);
 const activeIndex=visible.findIndex(x=>x.id===active);
 const activeItem=visible[activeIndex];
 const activeIds=activeItem?photosFor(activeItem.id,photoSets):[];
 const index=Math.min(activePhoto,Math.max(0,activeIds.length-1));
 function navigate(direction:number){
  if(!activeItem)return;
  if(index+direction>=0&&index+direction<activeIds.length){setActivePhoto(index+direction);return;}
  const next=visible[(activeIndex+direction+visible.length)%visible.length];
  setActive(next.id);setActivePhoto(direction>0?0:photosFor(next.id,photoSets).length-1);
 }
 useEffect(()=>{if(!activeItem)return;const listener=(e:KeyboardEvent)=>{if(e.key==='Escape')setActive(null);if(e.key==='ArrowRight'){e.preventDefault();navigate(1)}if(e.key==='ArrowLeft'){e.preventDefault();navigate(-1)}};document.addEventListener('keydown',listener);return()=>document.removeEventListener('keydown',listener)},[active,activePhoto,category,photoSets,extra,details]);
 async function unsubscribe(){setBusy(true);try{const r=await fetch('/api/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})});if(!r.ok)throw Error();setStatus('Votre adresse a été retirée de la liste.');setUnsub(false);setToken('')}catch{setStatus('Impossible de vous désinscrire pour le moment.')}finally{setBusy(false)}}
 return <>
 <header className="header"><a href="#" className="wordmark"><span>Fred's <em>cake</em></span></a><nav aria-label="Navigation principale"><a href="#creations">Créations</a><a href="#videos">Vidéos</a><a href="#newsletter">Newsletter</a>{admin&&<a href="/admin">Administration</a>}</nav><a className="nav-cta" href="#newsletter">S’abonner</a></header>
 <main>
 {!activeItem&&<NewsletterFab/>}
 <section className="hero"><div className="hero-copy"><p className="eyebrow"><span/> PÂTISSERIE MAISON</p><h1>La gourmandise,<br/> <em>en création.</em></h1><p className="intro">Des tartes de saison, des entremets et des illusions gourmandes. Un carnet de pâtisserie à partager, au fil des envies et des saveurs.</p><a className="primary" href="#creations">Découvrir mes créations</a></div><div className="hero-photo"><img src={photo('2606')} alt="Tarte aux pêches et framboises, au bord de l’eau"/><div className="hero-caption">Tarte aux fruits <span>Création maison</span></div></div></section>
 <section className="gallery section" id="creations"><div className="section-head"><div><p className="eyebrow">LE CARNET GOURMAND</p><h2>Mes créations</h2></div><p>Un regard sur mes réalisations, des classiques aux créations plus inattendues.</p></div>
 <div className="filters" aria-label="Filtrer les créations">{['Toutes',...categoryOptions.filter(c=>allItems.some(i=>i.cat===c))].map(c=><button key={c} className={category===c?'selected':''} aria-pressed={category===c} onClick={()=>{setCategory(c);setActive(null)}}>{c}</button>)}</div>
 <div className="gallery-grid">{visible.map(x=><button className="creation" key={x.id} id={x.id} onClick={()=>{setActive(x.id);setActivePhoto(0)}}><div className="photo"><img src={photo(photosFor(x.id,photoSets)[0])} alt={x.title} style={{objectPosition:x.pos}} loading="lazy"/>{photosFor(x.id,photoSets).length>1&&<span className="photo-count">{photosFor(x.id,photoSets).length} photos</span>}<span className="zoom" aria-hidden="true">+</span></div><div className="creation-info"><h3>{x.title}</h3><span>{x.cat}</span>{x.comment&&<p className="creation-comment">{x.comment}</p>}</div></button>)}</div>
 </section>
 <section className="video-section section" id="videos"><div className="video-art"><video controls preload="metadata" playsInline poster={photo('3607')} aria-label="Montage vidéo de mes créations"><source src="/creations.mp4" type="video/mp4"/></video></div><div className="video-copy"><p className="eyebrow">DANS LES COULISSES</p><h2>La pâtisserie<br/><em>en mouvement.</em></h2><p>Découvrez un montage de mes créations en images. Les prochaines vidéos montreront aussi les étapes de réalisation.</p><a className="outline" href="#newsletter">Être informé des nouveautés</a></div></section>
 <section className="newsletter" id="newsletter"><div><p className="eyebrow">LA LETTRE GOURMANDE</p><h2>Un peu de douceur<br/>dans votre boîte mail.</h2><p>Recevez les nouvelles créations et les prochaines vidéos de l’atelier.</p></div><div>
 {unsub?<div><p>Souhaitez-vous retirer votre adresse de la newsletter ?</p><button className="primary" onClick={unsubscribe} disabled={busy}>Se désinscrire</button></div>:<div className="newsletter-signup"><a className="primary" href={formUrl} target="_blank" rel="noopener noreferrer">M’inscrire à la newsletter</a><p>Confirmez votre inscription par e-mail. Vous pourrez vous désinscrire à tout moment depuis nos newsletters.</p><small>Le formulaire sécurisé s’ouvre sur Brevo.</small></div>}
 {status&&<p role="status" className="form-message">{status}</p>}{token&&!unsub&&<a href={'?desinscription='+encodeURIComponent(token)+'#newsletter'}>Conserver mon lien de désinscription</a>}
 </div></section>
 </main>
 <footer><a className="wordmark" href="#"><span>Fred's <em>cake</em></span></a><div className="footer-social">{instagram?<a className="instagram-link" href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Suivre Fred sur Instagram" title="Instagram"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="instagram-gradient" cx="25%" cy="105%" r="120%"><stop offset="0" stopColor="#feda75"/><stop offset=".35" stopColor="#fa7e1e"/><stop offset=".62" stopColor="#d62976"/><stop offset=".83" stopColor="#962fbf"/><stop offset="1" stopColor="#4f5bd5"/></radialGradient></defs><rect width="32" height="32" rx="8" fill="url(#instagram-gradient)"/><rect x="7" y="7" width="18" height="18" rx="5.5" stroke="white" strokeWidth="2" fill="none"/><circle cx="16" cy="16" r="4.25" fill="none" stroke="white" strokeWidth="2"/><circle cx="21.5" cy="10.5" r="1.25" fill="white"/></svg></a>:<span>Instagram · profil à venir</span>}<span className="youtube-placeholder" role="img" aria-label="YouTube, bientôt disponible" title="YouTube – bientôt disponible"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="6" width="30" height="20" rx="6" fill="#ff0033"/><path d="M13 11.5 L22 16 L13 20.5 Z" fill="#fff"/></svg></span><a href="#newsletter">Newsletter</a><a href="/confidentialite">Confidentialité</a></div><span className="copyright">© {new Date().getFullYear()} Fred's cake</span></footer>
 {activeItem&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={activeItem.title} onClick={()=>setActive(null)}><button className="close" aria-label="Fermer" onClick={()=>setActive(null)}>×</button><button className="prev" aria-label="Photo précédente" onClick={e=>{e.stopPropagation();navigate(-1)}}>‹</button><figure onClick={e=>e.stopPropagation()}><img className="lightbox-main" src={photo(activeIds[index])} alt={activeItem.title+' – photo '+(index+1)}/><figcaption>{activeItem.title}{activeIds.length>1&&<span className="lightbox-counter"> · {index+1}/{activeIds.length}</span>}{activeIds.length>1&&<div className="lightbox-thumbnails">{activeIds.map((id,i)=><button type="button" className={index===i?'current':''} aria-label={'Voir la photo '+(i+1)} aria-pressed={index===i} key={id} onClick={()=>setActivePhoto(i)}><img src={photo(id)} alt=""/></button>)}</div>}{activeItem.comment&&<p className="lightbox-comment">{activeItem.comment}</p>}</figcaption></figure><button className="next" aria-label="Photo suivante" onClick={e=>{e.stopPropagation();navigate(1)}}>›</button></div>}
 </>;
}
