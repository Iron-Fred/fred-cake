import {env} from 'cloudflare:workers';
import {cache} from 'react';
import {items, photosFor, type CreationDetails} from './creations';
import {getPhotoSets} from './photo-store';

type Row = {id:string; title:string; comment:string; category:string|null};

export async function readCreations() {
  const db = env.DB!;
  const [base, uploads, photos] = await Promise.all([
    db.prepare('SELECT id,title,comment,category FROM creation_details').all<Row>(),
    db.prepare('SELECT id,title,category,comment FROM uploaded_creations ORDER BY created_at DESC').all<Row>(),
    getPhotoSets()
  ]);
  const details: Record<string,CreationDetails> = {};
  for (const row of base.results) {
    const item = items.find(i=>i.id===row.id);
    if (item) details[row.id] = {title:row.title, comment:row.comment, cat:row.category||item.cat};
  }
  const extra = uploads.results.map(({id,title,category,comment})=>{
    const cat = category || 'Autres';
    details[id] = {title,comment,cat};
    return {id,title,cat,pos:'50% 50%'};
  });
  return {details,extra,photos};
}

// React cache is scoped to the current render, including generateMetadata.
export const catalog = cache(async ()=>{
  const {details,extra,photos} = await readCreations();
  return [...extra,...items].map(item=>({
    ...item, ...details[item.id], comment:details[item.id]?.comment||'', ids:photosFor(item.id,photos)
  }));
});
export type Entry = Awaited<ReturnType<typeof catalog>>[number];
