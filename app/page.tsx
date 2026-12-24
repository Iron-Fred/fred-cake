import Gallery from './gallery';
import {catalog} from './catalog';
import {getCategories} from './category-store';
import {isAdmin} from './admin-auth';
import {brand,instagram,JsonLd,metadataFor,origin,urlFor,imagesFor} from './seo';

export const dynamic='force-dynamic';
export const metadata=metadataFor(
  brand+' – Pâtisserie maison, tartes, entremets et trompe-l’œil',
  'Explorez le carnet de pâtisserie de Fred. Découvrez en photos et en vidéo ses tartes de saison, ses entremets et ses fruits en trompe-l’œil.',
  origin+'/', origin+'/photos/IMG_2606.webp'
);

export default async function Home(){
  const [entries,categories,admin]=await Promise.all([catalog(),getCategories(),isAdmin()]);
  return <>
    <JsonLd graph={[
      {'@type':'WebSite',name:brand,url:origin+'/',publisher:{'@type':'Person',name:'Fred',sameAs:[instagram]}},
      {'@type':'ItemList',name:'Mes créations',itemListElement:entries.map((item,i)=>({
        '@type':'ListItem',position:i+1,name:item.title,url:urlFor(item),image:imagesFor(item)[0]
      }))}
    ]}/>
    <Gallery allItems={entries} categoryOptions={categories} admin={admin}/>
  </>;
}
