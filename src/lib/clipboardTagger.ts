// Smart tagging for clipboard content
export function getClipboardTags(content: string): string[] {
  if (!content) return ['clipboard'];
  
  const text = content.toLowerCase();
  const tags = ['clipboard'];
  
  // URL detection
  if (text.includes('http://') || text.includes('https://') || text.includes('www.')) {
    tags.push('url', 'link');
  }
  
  // Email detection
  if (text.includes('@') && text.includes('.com')) {
    tags.push('email');
  }
  
  // Code detection
  if (text.includes('function') || text.includes('const ') || text.includes('import ') || 
      text.includes('class ') || text.includes('def ') || text.includes('<?php')) {
    tags.push('code');
  }
  
  // Quote detection
  if (text.startsWith('"') && text.endsWith('"') || 
      text.startsWith("'") && text.endsWith("'")) {
    tags.push('quote');
  }
  
  // Long text (article/document)
  if (content.length > 500) {
    tags.push('article', 'long-text');
  }
  
  // Short text (note/snippet)
  if (content.length < 100) {
    tags.push('snippet', 'note');
  }
  
  return [...new Set(tags)];
}