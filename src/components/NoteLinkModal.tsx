import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Search, Link } from 'lucide-react';
import { Capture } from '../types/database';

interface NoteLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCaptureId: string;
  onLinkCreated: () => void;
}

export const NoteLinkModal: React.FC<NoteLinkModalProps> = ({
  isOpen,
  onClose,
  currentCaptureId,
  onLinkCreated
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [notes, setNotes] = useState<Capture[]>([]);
  const [connectionType, setConnectionType] = useState('related');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      searchNotes();
    }
  }, [isOpen, searchTerm]);

  const searchNotes = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('captures')
        .select('id, title, content, zettel_id, created_at')
        .neq('id', currentCaptureId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (searchTerm.trim()) {
        query = query.or(`title.ilike.%${searchTerm}%,content.ilike.%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Error searching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const createConnection = async (targetId: string) => {
    try {
      const { error } = await supabase
        .from('note_connections')
        .insert({
          source_capture_id: currentCaptureId,
          target_capture_id: targetId,
          connection_type: connectionType
        });

      if (error) throw error;
      onLinkCreated();
      onClose();
    } catch (error) {
      console.error('Error creating connection:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Link to Note</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4">
          <select
            value={connectionType}
            onChange={(e) => setConnectionType(e.target.value)}
            className="w-full p-2 border rounded-lg mb-3"
          >
            <option value="related">Related to</option>
            <option value="builds_on">Builds on</option>
            <option value="contradicts">Contradicts</option>
            <option value="supports">Supports</option>
          </select>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg"
            />
          </div>
        </div>

        <div className="overflow-y-auto max-h-96">
          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : notes.length === 0 ? (
            <div className="text-center py-4 text-gray-500">No notes found</div>
          ) : (
            <div className="space-y-2">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => createConnection(note.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium">{note.title}</div>
                      <div className="text-sm text-gray-500 truncate">
                        {note.content.substring(0, 100)}...
                      </div>
                      {note.zettel_id && (
                        <div className="text-xs text-blue-600 font-mono">
                          [[{note.zettel_id}]]
                        </div>
                      )}
                    </div>
                    <Link className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};