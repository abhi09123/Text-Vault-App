import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Network, Plus, ArrowRight, ArrowLeft, Trash2 } from 'lucide-react';
import { NoteLinkModal } from './NoteLinkModal';

interface Connection {
  id: string;
  target_capture_id: string;
  connection_type: string;
  target_title: string;
  target_zettel_id: string;
}

interface Backlink {
  id: string;
  source_capture_id: string;
  connection_type: string;
  source_title: string;
  source_zettel_id: string;
}

interface ZettelkastenViewProps {
  captureId: string;
  onLinkNote: (targetId: string, type: string) => void;
  onNavigateToNote?: (captureId: string) => void;
}

export const ZettelkastenView: React.FC<ZettelkastenViewProps> = ({ 
  captureId, 
  onLinkNote, 
  onNavigateToNote 
}) => {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [backlinks, setBacklinks] = useState<Backlink[]>([]);
  const [showLinkModal, setShowLinkModal] = useState(false);

  useEffect(() => {
    loadConnections();
    loadBacklinks();
  }, [captureId]);

  const loadConnections = async () => {
    const { data } = await supabase
      .from('note_connections')
      .select(`
        id,
        target_capture_id,
        connection_type,
        target:captures!target_capture_id(title, zettel_id)
      `)
      .eq('source_capture_id', captureId);

    if (data) {
      setConnections(data.map(conn => ({
        id: conn.id,
        target_capture_id: conn.target_capture_id,
        connection_type: conn.connection_type,
        target_title: conn.target.title,
        target_zettel_id: conn.target.zettel_id
      })));
    }
  };

  const loadBacklinks = async () => {
    const { data } = await supabase
      .from('note_connections')
      .select(`
        id,
        source_capture_id,
        connection_type,
        source:captures!source_capture_id(title, zettel_id)
      `)
      .eq('target_capture_id', captureId);

    if (data) {
      setBacklinks(data.map(conn => ({
        id: conn.id,
        source_capture_id: conn.source_capture_id,
        connection_type: conn.connection_type,
        source_title: conn.source.title,
        source_zettel_id: conn.source.zettel_id
      })));
    }
  };

  const deleteConnection = async (connectionId: string) => {
    try {
      const { error } = await supabase
        .from('note_connections')
        .delete()
        .eq('id', connectionId);

      if (error) throw error;
      loadConnections();
      loadBacklinks();
    } catch (error) {
      console.error('Error deleting connection:', error);
    }
  };

  const handleLinkCreated = () => {
    loadConnections();
    loadBacklinks();
  };

  return (
    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Network className="w-4 h-4 text-blue-600" />
          <span className="font-medium text-gray-900">Zettelkasten Links</span>
        </div>
        <button
          onClick={() => setShowLinkModal(true)}
          className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm"
        >
          <Plus className="w-3 h-3" />
          <span>Link Note</span>
        </button>
      </div>
      
      {/* Outgoing Links */}
      {connections.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Links to:</h4>
          <div className="space-y-2">
            {connections.map(conn => (
              <div key={conn.id} className="flex items-center justify-between group">
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-gray-500">{conn.connection_type}:</span>
                  <ArrowRight className="w-3 h-3 text-gray-400" />
                  <button
                    onClick={() => onNavigateToNote?.(conn.target_capture_id)}
                    className="text-blue-600 hover:text-blue-800 font-mono"
                  >
                    [[{conn.target_zettel_id}]]
                  </button>
                  <span className="text-gray-700">{conn.target_title}</span>
                </div>
                <button
                  onClick={() => deleteConnection(conn.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Incoming Links (Backlinks) */}
      {backlinks.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Linked from:</h4>
          <div className="space-y-2">
            {backlinks.map(link => (
              <div key={link.id} className="flex items-center space-x-2 text-sm">
                <button
                  onClick={() => onNavigateToNote?.(link.source_capture_id)}
                  className="text-blue-600 hover:text-blue-800 font-mono"
                >
                  [[{link.source_zettel_id}]]
                </button>
                <ArrowLeft className="w-3 h-3 text-gray-400" />
                <span className="text-gray-500">{link.connection_type}</span>
                <span className="text-gray-700">{link.source_title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {connections.length === 0 && backlinks.length === 0 && (
        <p className="text-gray-500 text-sm">No connected notes yet</p>
      )}

      <NoteLinkModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        currentCaptureId={captureId}
        onLinkCreated={handleLinkCreated}
      />
    </div>
  );
};