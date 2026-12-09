import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://kwyjgnmbolsrqzjmgwkv.supabase.co'
const supabaseKey = 'sb_publishable_MV1oE-jiebu3C8-g9OjT2Q_JLLi8Uyz'
export const supabase = createClient(supabaseUrl, supabaseKey)
