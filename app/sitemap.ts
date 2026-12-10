import { MetadataRoute } from 'next';
import { getServiceSupabase } from '@/lib/supabase';

const BASE = 'https://competitor-review-spy.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const static_pages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE}/analyze`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/privacy`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/terms`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  ];

  try {
    const { data: posts } = await getServiceSupabase()
      .from('blog_posts')
      .select('slug, updated_at')
      .eq('published', true)
      .eq('site', 'crs');

    const blog_pages: MetadataRoute.Sitemap = (posts ?? []).map((p) => ({
      url: `${BASE}/blog/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

    return [...static_pages, ...blog_pages];
  } catch {
    return static_pages;
  }
}
