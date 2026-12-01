"use client";
import { useEffect, useState } from "react";

export default function DebugPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const claimedSpaces = localStorage.getItem('claimedSpaces');
    setData(claimedSpaces ? JSON.parse(claimedSpaces) : []);
  }, []);

  const clearStorage = () => {
    localStorage.removeItem('claimedSpaces');
    setData([]);
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'monospace' }}>
      <h1>Debug: localStorage</h1>
      <button onClick={clearStorage} style={{ marginBottom: '20px', padding: '10px 20px', cursor: 'pointer' }}>
        Clear localStorage
      </button>
      <pre style={{ background: '#f5f5f5', padding: '20px', overflow: 'auto' }}>
        {JSON.stringify(data, null, 2)}
      </pre>
      <a href="/" style={{ display: 'block', marginTop: '20px' }}>← Back to home</a>
    </div>
  );
}
