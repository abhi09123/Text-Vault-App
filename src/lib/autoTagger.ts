// Auto-tagging based on website domain
export function getAutoTags(sourceUrl: string): string[] {
  if (!sourceUrl) return [];
  
  try {
    const url = new URL(sourceUrl);
    const domain = url.hostname.toLowerCase().replace('www.', '');
    
    const domainTags: Record<string, string[]> = {
      'github.com': ['github', 'code'],
      'stackoverflow.com': ['stackoverflow', 'programming'],
      'twitter.com': ['twitter', 'social'],
      'x.com': ['twitter', 'social'],
      'medium.com': ['medium', 'article'],
      'dev.to': ['dev', 'programming'],
      'reddit.com': ['reddit', 'social'],
      'linkedin.com': ['linkedin', 'professional'],
      'youtube.com': ['youtube', 'video'],
      'docs.google.com': ['google-docs', 'document'],
      'notion.so': ['notion', 'notes'],
      'chatgpt.com': ['chatgpt', 'ai'],
      'openai.com': ['openai', 'ai'],
      'claude.ai': ['claude', 'ai'],
      'news.ycombinator.com': ['hackernews', 'tech'],
      'wikipedia.org': ['wikipedia', 'reference'],
      'aws.amazon.com': ['aws', 'cloud'],
      'vercel.com': ['vercel', 'deployment'],
      'netlify.com': ['netlify', 'deployment'],
      'supabase.com': ['supabase', 'database'],
      'firebase.google.com': ['firebase', 'database']
    };
    
    return domainTags[domain] || [domain.split('.')[0]];
  } catch {
    return [];
  }
}