import {isAdmin} from '../admin-auth';
import {requireChatGPTUser} from '../chatgpt-auth';
import AdminEditor from './editor';
export const dynamic='force-dynamic';
export default async function AdminPage(){
 await requireChatGPTUser('/admin');
 if(!await isAdmin())return <main className="admin-shell"><h1>Accès réservé</h1><p>Cet espace est réservé au propriétaire du site.</p><a className="primary" href="/">Retour au site</a></main>;
 return <AdminEditor/>;
}
