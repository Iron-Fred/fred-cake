import type {Metadata} from 'next';
import {creationPath,photo} from './creations';
import type {Entry} from './catalog';

export const origin = 'https://fredcake.fr';
export const brand = 'Fred’s Cake';
export {instagram} from './social';
export const urlFor = (item:Entry)=>origin+creationPath(item);
export const imagesFor = (item:Entry)=>item.ids.map(id=>origin+photo(id));

export function metadataFor(title:string, description:string, url:string, image?:string):Metadata {
  const images = image ? [image] : [];
  return {
    title,description,alternates:{canonical:url},
    openGraph:{type:'website',locale:'fr_FR',siteName:brand,title,description,url,images},
    twitter:{card:'summary_large_image',title,description,images}
  };
}

export function JsonLd({graph}:{graph:object[]}) {
  const json = JSON.stringify({'@context':'https://schema.org','@graph':graph});
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:json.replace(/</g,'\\u003c')}}/>;
}
