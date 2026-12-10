import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://fpewxnxrnbyiqhhfugsz.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_Qa248F8lziwL9Y_e0HhVoA_qVaBx_Zh';

// Ein gemeinsamer Client für die ganze App (Spiel + Online-Tab)
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});
