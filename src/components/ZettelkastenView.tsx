import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Network, Plus, ArrowRight } from 'lucide-react';

interface Connection {
  id: string;
  target_capture_id: string;
  connection_type: string;
  target_title: string;
  target_zettel_id: string;
}

interface ZettelkastenViewProps {
  captureId: string;
  onLinkNote: (targetId: string, type: string) => void;
}

export const ZettelkastenView: React.FC<ZettelkastenViewProps> = ({ captureId, onLinkNote }) => {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [showLinkDialog, setShowLinkDialog] = useState(false);

  useEffect(() => {
    loadConnections();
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

  return (
    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Network className="w-4 h-4 text-blue-600" />
          <span className="font-medium text-gray-900">Connected Notes</span>
        </div>
        <button
          onClick={() => setShowLinkDialog(true)}
          className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm"
        >
          <Plus className="w-3 h-3" />
          <span>Link Note</span>
        </button>
      </div>
      
      {connections.length > 0 ? (
        <div className="space-y-2">
          {connections.map(conn => (
            <div key={conn.id} className="flex items-center space-x-2 text-sm">
              <span className="text-gray-500">{conn.connection_type}:</span>
              <ArrowRight className="w-3 h-3 text-gray-400" />
              <span className="text-blue-600">[[{conn.target_zettel_id}]]</span>
              <span className="text-gray-700">{conn.target_title}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm">No connected notes yet</p>
      )}
    </div>
  );
};