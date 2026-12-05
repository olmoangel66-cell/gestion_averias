const SUPABASE_URL = "https://qmnyjncwqxuvvhmaerzl.supabase.co/";
const SUPABASE_KEY = "sb_publishable_ohReVkQZpB71I1RTX9aytw_9jY-O85Q";
//const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


window.supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

console.log("URL:", SUPABASE_URL);

console.log(window.supabaseClient);

console.log("SUPABASE CLIENT:", window.supabaseClient);

console.log("WINDOW SUPABASE:", window.supabase);


