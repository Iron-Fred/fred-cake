import {env} from 'cloudflare:workers';
import {categories} from './creations';
export function categoryKey(value:string){return value.trim().replace(/\s+/g,' ').normalize('NFC').toLocaleLowerCase('fr');}
export async function getCategories(){
 if(!env.DB)throw Error('Database unavailable');
 const {results}=await env.DB.prepare('SELECT name FROM custom_categories ORDER BY created_at ASC, name ASC').all<{name:string}>();
 return [...categories,...results.map(r=>r.name)];
}
