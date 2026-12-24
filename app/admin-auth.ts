import {env} from 'cloudflare:workers';
import {getChatGPTUser} from './chatgpt-auth';
export async function isAdmin() {
  const user=await getChatGPTUser();
  const email=user?.email?.trim().toLowerCase();
  const allowed=[env.ADMIN_EMAIL,env.ADMIN_EMAIL_ALT].map(value=>value?.trim().toLowerCase()).filter(Boolean);
  return Boolean(email && allowed.includes(email));
}
