import { useRef, useCallback, useState, useEffect } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import * as THREE from 'three';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function createTextSprite(text, color = '#ffffff') {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 512;
  canvas.height = 64;
  const maxChars = 22;
  const displayText = text.length > maxChars ? text.substring(0, maxChars) + '…' : text;
  ctx.font = 'bold 24px JetBrains Mono, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 6;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.fillText(displayText, 256, 32);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, sizeAttenuation: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(36, 5, 1);
  return sprite;
}

export default function MemoryConstellation({ graphData, onNodeClick, selectedId, serendipityId }) {
  const fgRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [autoTarget, setAutoTarget] = useState(null);
  const containerRef = useRef();
  const textureCacheRef = useRef({});

  // Detect fullscreen changes (browser Fullscreen API)
  useEffect(() => {
    const handler = () => {
      const fs = !!document.fullscreenElement;
      setIsFullscreen(fs);
    };
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  // Toggle true browser fullscreen
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  useEffect(() => {
    const updateDimensions = () => {
      if (isFullscreen) {
        setDimensions({ width: window.innerWidth, height: window.innerHeight });
      } else if (containerRef.current) {
        setDimensions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
      }
    };
    updateDimensions();
    setTimeout(updateDimensions, 150);
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [graphData, isFullscreen]);

  // Auto-tour mode: fly to a random memory every 60s
  useEffect(() => {
    if (!autoMode || !graphData?.nodes?.length || !fgRef.current) return;

    const flyToRandom = () => {
      const nodes = graphData.nodes;
      const node = nodes[Math.floor(Math.random() * nodes.length)];
      setAutoTarget(node);
      if (onNodeClick) onNodeClick(node);

      const distance = 80;
      const distRatio = 1 + distance / Math.hypot(node.x || 1, node.y || 1, node.z || 1);
      fgRef.current.cameraPosition(
        { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio },
        node,
        2500
      );
    };

    flyToRandom();
    const interval = setInterval(flyToRandom, 60000);
    return () => clearInterval(interval);
  }, [autoMode, graphData, onNodeClick]);

  const handleClick = useCallback((node) => {
    if (!node) return;
    if (onNodeClick) onNodeClick(node);
    setAutoMode(false); // Stop auto when user clicks manually
    const distance = 120;
    const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);
    if (fgRef.current) {
      fgRef.current.cameraPosition(
        { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio },
        node, 1500
      );
    }
  }, [fgRef, onNodeClick]);

  const TYPE_COLORS_HEX = { working: '#14b8a6', episodic: '#f59e0b', semantic: '#8b5cf6' };

  const getTexture = useCallback((imageUrl) => {
    if (!imageUrl) return null;
    const fullUrl = `${API_BASE}${imageUrl}`;
    if (!textureCacheRef.current[fullUrl]) {
      textureCacheRef.current[fullUrl] = new THREE.TextureLoader().load(fullUrl);
    }
    return textureCacheRef.current[fullUrl];
  }, []);

  return (
    <div ref={containerRef} style={{
      width: '100%', height: '100%', position: 'absolute', inset: 0,
      zIndex: 5, background: isFullscreen ? '#000' : 'transparent'
    }}>
      {graphData && graphData.nodes.length > 0 && dimensions.width > 0 && (
        <ForceGraph3D
          ref={fgRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={{ nodes: graphData.nodes, links: graphData.edges }}
          nodeLabel="label"
          nodeRelSize={4}
          linkWidth={d => Math.max(0.5, d.strength * 1.5)}
          linkColor={() => 'rgba(255, 255, 255, 0.15)'}
          linkOpacity={0.6}
          nodeThreeObject={node => {
            const size = node.size || 6;
            const isSerendipity = node.id === serendipityId;
            const color = isSerendipity ? '#fbbf24' : (node.color || '#14b8a6');
            const group = new THREE.Group();
            const hasImage = node.image_url && node.image_url.length > 0;

            // Core sphere
            const coreGeo = new THREE.SphereGeometry(size * 0.5, 32, 32);
            let coreMat;
            if (hasImage) {
              const texture = getTexture(node.image_url);
              coreMat = new THREE.MeshBasicMaterial({ map: texture || undefined, color: texture ? undefined : color });
            } else {
              coreMat = new THREE.MeshBasicMaterial({ color });
            }
            group.add(new THREE.Mesh(coreGeo, coreMat));

            // Glow
            const glowGeo = new THREE.SphereGeometry(size * 0.85, 16, 16);
            const glowMat = new THREE.MeshBasicMaterial({
              color, transparent: true,
              opacity: node.id === selectedId ? 0.7 : (hasImage ? 0.15 : 0.25),
              wireframe: hasImage
            });
            group.add(new THREE.Mesh(glowGeo, glowMat));

            // Star
            if (node.starred) {
              const starGeo = new THREE.SphereGeometry(size * 0.2);
              const star = new THREE.Mesh(starGeo, new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
              star.position.set(0, size + 2, 0);
              group.add(star);
            }

            // Ring for photo nodes
            if (hasImage) {
              const ringGeo = new THREE.RingGeometry(size * 0.55, size * 0.65, 32);
              const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
              const ring = new THREE.Mesh(ringGeo, ringMat);
              ring.rotation.x = Math.PI / 2;
              ring.position.set(0, -(size * 0.6), 0);
              group.add(ring);
            }

            // Text label
            const labelText = node.label || node.content?.substring(0, 20) || '';
            if (labelText) {
              const textSprite = createTextSprite(labelText, TYPE_COLORS_HEX[node.type] || '#ffffff');
              textSprite.position.set(0, -(size + 4), 0);
              group.add(textSprite);
            }

            return group;
          }}
          onNodeClick={handleClick}
          backgroundColor="rgba(0,0,0,0)"
          showNavInfo={false}
        />
      )}

      {/* Fullscreen header */}
      {isFullscreen && (
        <div style={{ position: 'absolute', top: '20px', left: '24px', zIndex: 10 }}>
          <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono', letterSpacing: '3px', fontWeight: '600' }}>
            MNEMO CONSTELLATION — IMMERSIVE
          </span>
        </div>
      )}

      {/* Auto-tour indicator */}
      {autoMode && (
        <div style={{
          position: 'absolute', top: isFullscreen ? '50px' : '14px', left: '14px', zIndex: 10,
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.3)',
          padding: '6px 12px', borderRadius: '20px'
        }}>
          <span style={{
            width: '8px', height: '8px', borderRadius: '50%', background: '#14b8a6',
            animation: 'breathe 2s ease-in-out infinite', display: 'inline-block'
          }} />
          <span style={{ fontSize: '0.6rem', color: '#14b8a6', fontFamily: 'JetBrains Mono', fontWeight: '600', letterSpacing: '1px' }}>
            AUTO-TOUR {autoTarget ? `• ${(autoTarget.label || '').substring(0, 25)}` : ''}
          </span>
        </div>
      )}

      {/* ESC hint */}
      {isFullscreen && (
        <div style={{ position: 'absolute', bottom: '20px', left: '24px', zIndex: 10, fontSize: '0.6rem', color: 'rgba(255,255,255,0.25)', fontFamily: 'JetBrains Mono' }}>
          Press ESC or F11 to exit
        </div>
      )}

      {/* Controls */}
      <div style={{ position: 'absolute', bottom: '20px', right: '20px', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 10 }}>
        <button onClick={() => setAutoMode(a => !a)} style={{
          ...btnStyle,
          background: autoMode ? 'rgba(20, 184, 166, 0.25)' : 'rgba(0,0,0,0.4)',
          borderColor: autoMode ? 'rgba(20, 184, 166, 0.5)' : 'rgba(255, 255, 255, 0.1)',
          color: autoMode ? '#14b8a6' : '#fff'
        }}>
          {autoMode ? '⏸ STOP TOUR' : '▶ AUTO-TOUR'}
        </button>
        <button onClick={toggleFullscreen} style={{
          ...btnStyle,
          background: isFullscreen ? 'rgba(20, 184, 166, 0.25)' : 'rgba(0,0,0,0.4)',
          borderColor: isFullscreen ? 'rgba(20, 184, 166, 0.5)' : 'rgba(255, 255, 255, 0.1)',
        }}>
          {isFullscreen ? '⊡ EXIT FULLSCREEN' : '⊞ FULLSCREEN'}
        </button>
        <button onClick={() => {
          fgRef.current?.cameraPosition({ x: 0, y: 0, z: 400 }, { x: 0, y: 0, z: 0 }, 1500);
        }} style={btnStyle}>RESET VIEW</button>
      </div>
    </div>
  );
}

const btnStyle = {
  background: 'rgba(0,0,0,0.4)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: '#ffffff',
  padding: '8px 12px',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '10px',
  fontWeight: 'bold',
  fontFamily: 'JetBrains Mono',
  backdropFilter: 'blur(8px)',
  transition: 'all 0.2s'
};
