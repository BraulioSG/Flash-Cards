const { createClient } = require('@supabase/supabase-js');
const DATABASE_URL = process.env.DATABASE_URL;
const DATABASE_API_KEY = process.env.DATABASE_API_KEY;

const supabase = createClient(DATABASE_URL, DATABASE_API_KEY);

module.exports = { client: supabase };
