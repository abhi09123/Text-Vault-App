import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

interface Node {
  id: string;
  title: string;
  zettel_id: string;
  x: number;
  y: number;
}

interface Link {
  source: string;
  target: string;
  type: string;
}

interface NetworkGraphProps {
  captureId: string;
  onNodeClick: (captureId: string) => void;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ captureId, onNodeClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [links, setLinks] = useState<Link[]>([]);

  useEffect(() => {
    loadNetworkData();
  }, [captureId]);

  useEffect(() => {
    if (nodes.length > 0) {
      drawGraph();
    }
  }, [nodes, links]);

  const loadNetworkData = async () => {
    try {
      // Get current note
      const { data: currentNote } = await supabase
        .from('captures')
        .select('id, title, zettel_id')
        .eq('id', captureId)
        .single();

      if (!currentNote) return;

      // Get connected notes (both directions)
      const { data: connections } = await supabase
        .from('note_connections')
        .select(`
          source_capture_id,
          target_capture_id,
          connection_type,
          source:captures!source_capture_id(id, title, zettel_id),
          target:captures!target_capture_id(id, title, zettel_id)
        `)
        .or(`source_capture_id.eq.${captureId},target_capture_id.eq.${captureId}`);

      const nodeMap = new Map<string, Node>();
      const linkArray: Link[] = [];

      // Add current node
      nodeMap.set(currentNote.id, {
        id: currentNote.id,
        title: currentNote.title,
        zettel_id: currentNote.zettel_id || '',
        x: 200,
        y: 200
      });

      // Add connected nodes and links
      connections?.forEach((conn, index) => {
        const angle = (index / (connections.length || 1)) * 2 * Math.PI;
        const radius = 100;

        if (conn.source_capture_id === captureId) {
          // Outgoing connection
          if (!nodeMap.has(conn.target.id)) {
            nodeMap.set(conn.target.id, {
              id: conn.target.id,
              title: conn.target.title,
              zettel_id: conn.target.zettel_id || '',
              x: 200 + Math.cos(angle) * radius,
              y: 200 + Math.sin(angle) * radius
            });
          }
          linkArray.push({
            source: conn.source_capture_id,
            target: conn.target_capture_id,
            type: conn.connection_type
          });
        } else {
          // Incoming connection
          if (!nodeMap.has(conn.source.id)) {
            nodeMap.set(conn.source.id, {
              id: conn.source.id,
              title: conn.source.title,
              zettel_id: conn.source.zettel_id || '',
              x: 200 + Math.cos(angle) * radius,
              y: 200 + Math.sin(angle) * radius
            });
          }
          linkArray.push({
            source: conn.source_capture_id,
            target: conn.target_capture_id,
            type: conn.connection_type
          });
        }
      });

      setNodes(Array.from(nodeMap.values()));
      setLinks(linkArray);
    } catch (error) {
      console.error('Error loading network data:', error);
    }
  };

  const drawGraph = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw links
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    links.forEach(link => {
      const sourceNode = nodes.find(n => n.id === link.source);
      const targetNode = nodes.find(n => n.id === link.target);
      
      if (sourceNode && targetNode) {
        ctx.beginPath();
        ctx.moveTo(sourceNode.x, sourceNode.y);
        ctx.lineTo(targetNode.x, targetNode.y);
        ctx.stroke();

        // Draw arrow
        const angle = Math.atan2(targetNode.y - sourceNode.y, targetNode.x - sourceNode.x);
        const arrowLength = 10;
        ctx.beginPath();
        ctx.moveTo(targetNode.x - 20 * Math.cos(angle), targetNode.y - 20 * Math.sin(angle));
        ctx.lineTo(
          targetNode.x - 20 * Math.cos(angle) - arrowLength * Math.cos(angle - Math.PI / 6),
          targetNode.y - 20 * Math.sin(angle) - arrowLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(targetNode.x - 20 * Math.cos(angle), targetNode.y - 20 * Math.sin(angle));
        ctx.lineTo(
          targetNode.x - 20 * Math.cos(angle) - arrowLength * Math.cos(angle + Math.PI / 6),
          targetNode.y - 20 * Math.sin(angle) - arrowLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      }
    });

    // Draw nodes
    nodes.forEach(node => {
      const isCurrentNode = node.id === captureId;
      
      // Node circle
      ctx.beginPath();
      ctx.arc(node.x, node.y, 20, 0, 2 * Math.PI);
      ctx.fillStyle = isCurrentNode ? '#3b82f6' : '#e2e8f0';
      ctx.fill();
      ctx.strokeStyle = isCurrentNode ? '#1d4ed8' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Node label
      ctx.fillStyle = '#1f2937';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.zettel_id || node.title.substring(0, 10), node.x, node.y - 30);
    });
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Check if click is on a node
    nodes.forEach(node => {
      const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
      if (distance <= 20) {
        onNodeClick(node.id);
      }
    });
  };

  return (
    <div className="mt-4 p-4 bg-white border rounded-lg">
      <h4 className="text-sm font-medium text-gray-700 mb-3">Network Graph</h4>
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="border border-gray-200 cursor-pointer"
        onClick={handleCanvasClick}
      />
      <p className="text-xs text-gray-500 mt-2">Click nodes to navigate</p>
    </div>
  );
};