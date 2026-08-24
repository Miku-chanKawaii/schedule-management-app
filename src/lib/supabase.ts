import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://nmwitiajizsdiqnfqrga.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5td2l0aWFqaXpzZGlxbmZxcmdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4OTU4NDAsImV4cCI6MjA5MTQ3MTg0MH0.QSkq4B-pgu9ltl0g6sFkvkphI4_4rReS1d9KkJKkJtc'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
