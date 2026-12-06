import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { headerSecretAuthorized, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

function checkAuth(req: NextRequest) {
  return headerSecretAuthorized(req.headers.get('x-admin-password'), 'ADMIN_PASSWORD');
}

export async function GET(req: NextRequest) {
  const limited = rateLimit(`admin:${clientIp(req)}`, 30, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }
  if (!checkAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const supabase = getServiceSupabase();
  const { data: posts } = await supabase.from('blog_posts').select('id,title,slug,published,created_at').eq('site', 'crs').order('created_at', { ascending: false });
  return NextResponse.json({ posts: posts ?? [] });
}

export async function POST(req: NextRequest) {
  const limited = rateLimit(`admin:${clientIp(req)}`, 30, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }
  if (!checkAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const title = sanitizePlain(body.title, 200);
  const slug = sanitizePlain(body.slug, 200);
  if (!title || !slug || typeof body.content !== 'string') {
    return NextResponse.json({ error: 'Title, slug, and content are required' }, { status: 400 });
  }
  const supabase = getServiceSupabase();
  const { error } = await supabase.from('blog_posts').insert({
    title,
    slug,
    content: String(body.content).slice(0, 100_000),
    excerpt: sanitizePlain(body.excerpt, 500),
    category: sanitizePlain(body.category, 80),
    meta_description: sanitizePlain(body.meta_description, 300),
    meta_title: title,
    published: body.published === true,
    site: 'crs',
    read_time: Number.isFinite(Number(body.read_time)) ? Number(body.read_time) : 5,
  });
  if (error) return NextResponse.json({ error: 'Could not save the post' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
