import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../utils/supabase/info';
const origin = `https://${projectId}.supabase.co`;
export const auth = createClient(origin, publicAnonKey);
export async function cloud(path, {method='GET', body, signal, owner}={}) {
  const {data:{session}}=await auth.auth.getSession();
  if(!session || (owner && session.user.id !== owner)) throw Error('Sign in to access Loop storage.');
  const headers={apikey:publicAnonKey,Authorization:`Bearer ${session.access_token}`};
  if(body) headers['Content-Type']=body instanceof Blob?body.type:'application/json';
  const response=await fetch(`${origin}/functions/v1/make-server-7398d7f8/${path}`,{
    method,headers,signal,body:body instanceof Blob?body:body?JSON.stringify(body):undefined,
  });
  if(!response.ok){const detail=await response.json().catch(()=>null);throw Error(detail?.error||`Loop storage request failed (${response.status}).`)}
  return response;
}
