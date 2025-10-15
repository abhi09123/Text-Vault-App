import { supabase } from './supabase';

export const parseZettelLinks = (content: string, onNavigate: (captureId: string) => void) => {
  // Replace [[ZettelID]] patterns with clickable links
  return content.replace(/\[\[(\d{12})\]\]/g, (match, zettelId) => {
    return `<button class="zettel-link text-blue-600 hover:text-blue-800 font-mono underline" data-zettel-id="${zettelId}">${match}</button>`;
  });
};

export const setupZettelNavigation = (element: HTMLElement, onNavigate: (captureId: string) => void) => {
  const handleZettelClick = async (event: Event) => {
    const target = event.target as HTMLElement;
    if (target.classList.contains('zettel-link')) {
      event.preventDefault();
      const zettelId = target.getAttribute('data-zettel-id');
      if (zettelId) {
        try {
          const { data, error } = await supabase
            .from('captures')
            .select('id')
            .eq('zettel_id', zettelId)
            .single();

          if (error) throw error;
          if (data) {
            onNavigate(data.id);
          }
        } catch (error) {
          console.error('Error navigating to zettel:', error);
        }
      }
    }
  };

  element.addEventListener('click', handleZettelClick);
  
  // Return cleanup function
  return () => {
    element.removeEventListener('click', handleZettelClick);
  };
};