import {notFound,redirect} from 'next/navigation';
import {catalog} from '../../catalog';
import {creationPath} from '../../creations';
import Lightbox from '../../lightbox';
import {brand,imagesFor,JsonLd,metadataFor,origin,urlFor} from '../../seo';

export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};

async function resolveCreation({params}:Props){
  const {slug}=await params;
  const entries=await catalog();
  const index=entries.findIndex(item=>slug.endsWith('-'+item.id));
  if(index<0) notFound();
  const item=entries[index];
  // Titles can change and later revert, so don't permanently cache an old redirect.
  if(creationPath(item)!=='/creations/'+slug) redirect(creationPath(item));
  const description=item.comment.trim().replace(/\s+/g,' ') ||
    item.title+' · '+item.cat+'. Découvrez cette création de pâtisserie maison en images dans le carnet de '+brand+'.';
  return {entries,index,item,description};
}

export async function generateMetadata(props:Props){
  const {item,description}=await resolveCreation(props);
  return metadataFor(item.title+' – '+item.cat+' | '+brand,description.slice(0,160),urlFor(item),imagesFor(item)[0]);
}

export default async function CreationPage(props:Props){
  const {entries,index,item,description}=await resolveCreation(props);
  const url=urlFor(item);
  return <main>
    <JsonLd graph={[
      {'@type':'CreativeWork',name:item.title,url,description,image:imagesFor(item),genre:item.cat,
       author:{'@type':'Person',name:'Fred'},inLanguage:'fr'},
      {'@type':'BreadcrumbList',itemListElement:[
        {'@type':'ListItem',position:1,name:brand,item:origin+'/'},
        {'@type':'ListItem',position:2,name:item.title,item:url}
      ]}
    ]}/>
    <Lightbox key={item.id} activeItem={item}
      previous={creationPath(entries[(index+entries.length-1)%entries.length])}
      next={creationPath(entries[(index+1)%entries.length])}/>
  </main>;
}
