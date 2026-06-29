// utils/supabase.js
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SUPABASE_URL, SUPABASE_KEY } from "../env.json";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage, // Persist session across app restarts
    autoRefreshToken: true,
    persistSession: true,
  },
});

console.log("🔌 [CUSTOMER] Connected to Supabase URL:", SUPABASE_URL);
