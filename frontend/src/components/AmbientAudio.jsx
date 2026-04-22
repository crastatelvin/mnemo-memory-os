import { useEffect, useRef } from 'react';

export default function AmbientAudio({ stats }) {
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);
  const filterRef = useRef(null);

  useEffect(() => {
    const startAudio = () => {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtxRef.current = new Ctx();
        
        const osc = audioCtxRef.current.createOscillator();
        const filter = audioCtxRef.current.createBiquadFilter();
        const gainNode = audioCtxRef.current.createGain();
        
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        
        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtxRef.current.destination);
        gainNode.gain.value = 0.02; // very quiet ambient drone
        
        osc.start();
        oscRef.current = osc;
        filterRef.current = filter;
      }
    };
    
    document.addEventListener('click', startAudio, { once: true });
    return () => { document.removeEventListener('click', startAudio); };
  }, []);

  useEffect(() => {
    if (oscRef.current && audioCtxRef.current) {
       // Adjust drone based on memory volume safely
       const byType = stats?.by_type || {};
       const emotions = stats?.emotions || {};
       const happy = byType.happy || emotions.happy || 0;
       const concerned = byType.concerned || emotions.concerned || 0;
       const freq = 100 + happy * 5 - concerned * 5;
       oscRef.current.frequency.setTargetAtTime(Math.max(50, Math.min(400, freq)), audioCtxRef.current.currentTime, 2);
    }
  }, [stats]);

  return null;
}
