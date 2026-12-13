import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loader({ text = "Loading..." }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '300px', width: '100%', justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent', color: '#64748b' }}>
      <Loader2 size={48} className="animate-spin" style={{ marginBottom: '16px', animation: 'spin 1s linear infinite' }} />
      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
      <h3 style={{ margin: 0, fontWeight: 500, color: '#475569' }}>{text}</h3>
    </div>
  );
}
