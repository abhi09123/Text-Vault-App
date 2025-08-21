// Voice note tagging based on content analysis
export function getVoiceTags(content: string): string[] {
  if (!content) return ['voice-note'];
  
  const text = content.toLowerCase();
  const tags = ['voice-note'];
  
  // Meeting-related keywords
  if (text.includes('meeting') || text.includes('call') || text.includes('discuss') || 
      text.includes('agenda') || text.includes('action item') || text.includes('follow up')) {
    tags.push('meeting');
  }
  
  // Idea-related keywords
  if (text.includes('idea') || text.includes('brainstorm') || text.includes('concept') || 
      text.includes('think') || text.includes('maybe') || text.includes('what if')) {
    tags.push('idea');
  }
  
  // Task-related keywords
  if (text.includes('todo') || text.includes('task') || text.includes('need to') || 
      text.includes('remember') || text.includes('don\'t forget') || text.includes('must')) {
    tags.push('task');
  }
  
  // Note-related keywords
  if (text.includes('note') || text.includes('reminder') || text.includes('important') || 
      text.includes('key point') || text.includes('summary')) {
    tags.push('note');
  }
  
  // Personal keywords
  if (text.includes('personal') || text.includes('family') || text.includes('home') || 
      text.includes('weekend') || text.includes('vacation')) {
    tags.push('personal');
  }
  
  // Work keywords
  if (text.includes('work') || text.includes('project') || text.includes('client') || 
      text.includes('deadline') || text.includes('business')) {
    tags.push('work');
  }
  
  return [...new Set(tags)]; // Remove duplicates
}