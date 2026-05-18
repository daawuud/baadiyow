'use client';

import { useState } from 'react';

export default function UploadImage({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function upload(file: File | null) {
    if (!file) return;
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(result.error || 'Upload failed');
      return;
    }

    onUploaded(result.url);
  }

  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-4">
      <input type="file" accept="image/*" onChange={(event) => upload(event.target.files?.[0] || null)} className="w-full text-sm" />
      {loading && <p className="mt-2 text-sm font-semibold text-blue-700">Uploading...</p>}
      {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}
