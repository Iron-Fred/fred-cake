export const items=[
 {id:'2606',title:'Pêches et framboises',cat:'Tartes',pos:'50% 63%'},
 {id:'3755',title:'Entremets aux noisettes',cat:'Entremets',pos:'50% 62%'},
 {id:'3607',title:'Mangue en trompe-l’œil',cat:'Trompe-l’œil',pos:'50% 67%'},
 {id:'3726',title:'Meringue et agrumes',cat:'Tartes',pos:'50% 53%'},
 {id:'3271',title:'Fleur de poire',cat:'Tartes',pos:'50% 68%'},
 {id:'3727',title:'Entremets et caramel',cat:'Entremets',pos:'50% 65%'},
 {id:'3141',title:'Couronne d’agrumes',cat:'Tartes',pos:'50% 56%'},
 {id:'3118',title:'Tarte aux pêches',cat:'Tartes',pos:'50% 65%'},
 {id:'2881',title:'Citron meringué',cat:'Tartes',pos:'50% 61%'},
 {id:'2556',title:'Tarte aux fraises',cat:'Tartes',pos:'50% 50%'},
];
export const photo=(id:string)=>id.startsWith('new-')?'/api/photo?id='+encodeURIComponent(id):'/photos/IMG_'+id+'.webp';

export type CreationDetails = { title: string; comment: string; cat: string };

export const categories=['Tartes','Entremets','Trompe-l’œil','Autres'];
export type Creation = {id:string;title:string;cat:string;pos:string};
export type PhotoSets = Record<string,string[]>;
export const photosFor = (id:string, sets:PhotoSets):string[] => sets[id]?.length ? sets[id] : [id];
export const MAX_PHOTOS = 10;

export function creationPath({title,id}: Pick<Creation,'title'|'id'>) {
  const slug = title.toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-')
    .slice(0,80).replace(/^-|-$/g,'') || 'creation';
  return '/creations/'+slug+'-'+id;
}
