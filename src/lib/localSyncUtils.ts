import { supabase } from './supabase';

export interface PendingCapture {
  id: string;
  title: string;
  content: string;
  source_url?: string;
  folder_id?: string;
  tags?: string[];
  user_id: string;
  created_at: string;
  sync_status: 'pending' | 'syncing' | 'synced' | 'failed';
}

export const getPendingCaptures = (): PendingCapture[] => {
  const pendingCaptures: PendingCapture[] = [];
  
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('pending_capture_')) {
        try {
          const data = localStorage.getItem(key);
          if (data) {
            const capture = JSON.parse(data) as PendingCapture;
            pendingCaptures.push(capture);
          }
        } catch (parseError) {
          console.warn('Error parsing pending capture:', key, parseError);
          // Remove corrupted data
          localStorage.removeItem(key);
        }
      }
    }
  } catch (error) {
    console.error('Error getting pending captures:', error);
  }
  
  return pendingCaptures.sort((a, b) => 
    new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
};

export const syncPendingCaptures = async (): Promise<{
  synced: number;
  failed: number;
  errors: string[];
}> => {
  const pendingCaptures = getPendingCaptures();
  let synced = 0;
  let failed = 0;
  const errors: string[] = [];

  console.log(`🔄 Found ${pendingCaptures.length} pending captures to sync`);

  for (const capture of pendingCaptures) {
    try {
      console.log(`🔄 Syncing capture: ${capture.title}`);
      
      // Mark as syncing
      capture.sync_status = 'syncing';
      localStorage.setItem(`pending_capture_${capture.id}`, JSON.stringify(capture));

      // Prepare data for Supabase (remove local-only fields)
      const { id, sync_status, ...captureData } = capture;

      // Insert into Supabase
      const { data, error } = await supabase
        .from('captures')
        .insert(captureData)
        .select();

      if (error) {
        throw error;
      }

      if (data && data.length > 0) {
        console.log(`✅ Synced capture: ${capture.title}`);
        // Remove from localStorage after successful sync
        localStorage.removeItem(`pending_capture_${capture.id}`);
        synced++;
      } else {
        throw new Error('No data returned from insert operation');
      }

    } catch (error: any) {
      console.error(`❌ Failed to sync capture: ${capture.title}`, error);
      
      // Mark as failed
      capture.sync_status = 'failed';
      localStorage.setItem(`pending_capture_${capture.id}`, JSON.stringify(capture));
      
      failed++;
      errors.push(`${capture.title}: ${error.message || 'Unknown error'}`);
    }
  }

  console.log(`📊 Sync complete: ${synced} synced, ${failed} failed`);
  
  return { synced, failed, errors };
};

export const clearPendingCaptures = (): void => {
  try {
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('pending_capture_')) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    console.log(`🧹 Cleared ${keysToRemove.length} pending captures`);
  } catch (error) {
    console.error('Error clearing pending captures:', error);
  }
};

export const retryFailedCaptures = async (): Promise<{
  synced: number;
  stillFailed: number;
  errors: string[];
}> => {
  const pendingCaptures = getPendingCaptures();
  const failedCaptures = pendingCaptures.filter(c => c.sync_status === 'failed');
  
  if (failedCaptures.length === 0) {
    return { synced: 0, stillFailed: 0, errors: [] };
  }

  console.log(`🔄 Retrying ${failedCaptures.length} failed captures`);
  
  // Reset failed captures to pending
  failedCaptures.forEach(capture => {
    capture.sync_status = 'pending';
    localStorage.setItem(`pending_capture_${capture.id}`, JSON.stringify(capture));
  });

  // Sync them
  const result = await syncPendingCaptures();
  
  return {
    synced: result.synced,
    stillFailed: result.failed,
    errors: result.errors
  };
};