import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export function publicClient() {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
  return createClient<Database>(process.env['SUPABASE_URL']!, key, {
    auth: { persistSession:false, autoRefreshToken:false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey',key); return fetch(input,{...init,headers});
    } },
  });
}
export async function photoUrls<T extends {image:string|null}>(rows:T[]) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  return Promise.all(rows.map(async row => {
    if (!row.image?.startsWith('photo/')) return row;
    const { data, error } = await supabaseAdmin.storage.from('product-photos').createSignedUrl(row.image,3600);
    if(error) return {...row,image:null};
    return {...row,image:data.signedUrl};
  }));
}
