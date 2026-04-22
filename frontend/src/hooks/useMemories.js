import { useState, useCallback, useEffect, useRef } from 'react';
import { getMemories, getGraph, getInsights } from '../services/api';

export default function useMemories() {
  const [memories, setMemories] = useState([]);
  const [graphData, setGraphData] = useState(null);
  const [insights, setInsights] = useState(null);
  const [activeLayer, setActiveLayer] = useState(null);
  const [loading, setLoading] = useState(false);
  const isInitialMount = useRef(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [mems, graph, ins] = await Promise.all([
        getMemories(activeLayer),
        getGraph(),
        getInsights()
      ]);
      setMemories(mems);
      setGraphData(graph);
      setInsights(ins);
    } catch (e) {
      console.error('Failed to load memories:', e);
    } finally {
      setLoading(false);
    }
  }, [activeLayer]);

  useEffect(() => { 
    loadAll(); 
  }, [loadAll]);

  // WebSocket connection for real-time updates
  useEffect(() => {
    let ws;
    let reconnectTimeout;

    const connect = () => {
      ws = new WebSocket('ws://localhost:8000/ws');
      
      ws.onopen = () => {
        console.log("WS Connected");
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (['new_memory', 'deleted_memory', 'updated_memory'].includes(data.event)) {
            loadAll();
          }
        } catch (e) {
          console.error("WS parse error", e);
        }
      };

      ws.onclose = () => {
        console.log("WS Disconnected. Reconnecting in 3s...");
        reconnectTimeout = setTimeout(connect, 3000);
      };
      
      ws.onerror = (err) => {
        console.error("WS Error:", err);
        ws.close();
      }
    };

    connect();

    return () => {
      clearTimeout(reconnectTimeout);
      if (ws) {
        ws.onclose = null; // Prevent reconnect loop on unmount
        ws.close();
      }
    };
  }, [loadAll]);

  return { memories, graphData, insights, activeLayer, setActiveLayer, loading, refresh: loadAll };
}
