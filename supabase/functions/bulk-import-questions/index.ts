// Optional Supabase Edge Function for high-volume server-side CSV bulk question imports.
// Requires SUPABASE_URL and SUPABASE_ANON_KEY in Edge Function runtime secrets.
// Never expose a service_role key in the frontend application.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface IncomingRow {
  row_number?: number;
  category_id: string;
  subject_id: string;
  chapter_id: string;
  question_text: string;
  question_image_url?: string | null;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  explanation?: string | null;
  difficulty?: 'easy' | 'medium' | 'hard';
  marks?: number;
  negative_marks?: number;
  is_active?: boolean;
}

const ALLOWED_ORIGINS = Deno.env.get('ALLOWED_ORIGIN') ?? '*';
const MAX_BATCH_SIZE = 250;

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}

function isSafeHttpUrl(url?: string | null): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders() });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
      status: 401,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !supabaseAnonKey) {
    return new Response(
      JSON.stringify({ error: 'Supabase environment variables are not configured' }),
      { status: 500, headers: { ...corsHeaders(), 'Content-Type': 'application/json' } }
    );
  }

  // Forward the caller JWT so RLS policies and public.is_admin() enforce admin permissions.
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return new Response(JSON.stringify({ error: 'Invalid session' }), {
      status: 401,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Admin access required' }), {
      status: 403,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }

  let body: { rows?: IncomingRow[]; skipDuplicates?: boolean };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body' }), {
      status: 400,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }

  const rows = Array.isArray(body.rows) ? body.rows : [];
  if (rows.length === 0) {
    return new Response(JSON.stringify({ error: 'No rows provided' }), {
      status: 400,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }

  if (rows.length > MAX_BATCH_SIZE) {
    return new Response(
      JSON.stringify({ error: `Batch exceeds maximum of ${MAX_BATCH_SIZE} rows` }),
      { status: 400, headers: { ...corsHeaders(), 'Content-Type': 'application/json' } }
    );
  }

  const sanitizedRows = [];
  const rejectedRows = [];

  for (const row of rows) {
    if (
      !row.category_id ||
      !row.subject_id ||
      !row.chapter_id ||
      !row.question_text?.trim() ||
      !row.option_a?.trim() ||
      !row.option_b?.trim() ||
      !row.option_c?.trim() ||
      !row.option_d?.trim() ||
      !['A', 'B', 'C', 'D'].includes(row.correct_answer) ||
      !isSafeHttpUrl(row.question_image_url)
    ) {
      rejectedRows.push({
        row_number: row.row_number ?? '',
        question_text: row.question_text?.slice(0, 120) ?? '',
        reason: 'Row failed server-side validation.',
      });
      continue;
    }

    sanitizedRows.push({
      ...row,
      marks: typeof row.marks === 'number' && row.marks > 0 ? row.marks : 1,
      negative_marks:
        typeof row.negative_marks === 'number' && row.negative_marks >= 0
          ? row.negative_marks
          : 0,
      difficulty:
        row.difficulty === 'easy' || row.difficulty === 'hard'
          ? row.difficulty
          : 'medium',
      is_active: row.is_active !== false,
    });
  }

  const { data: rpcResult, error: rpcError } = await supabase.rpc(
    'bulk_import_questions',
    {
      p_rows: sanitizedRows,
      p_skip_duplicates: body.skipDuplicates !== false,
    }
  );

  if (rpcError) {
    return new Response(JSON.stringify({ error: rpcError.message }), {
      status: 500,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }

  return new Response(
    JSON.stringify({
      imported_count: rpcResult?.imported_count ?? 0,
      skipped_duplicates: rpcResult?.skipped_duplicates ?? 0,
      failed_rows: [...rejectedRows, ...(rpcResult?.failed_rows ?? [])],
    }),
    { status: 200, headers: { ...corsHeaders(), 'Content-Type': 'application/json' } }
  );
});
