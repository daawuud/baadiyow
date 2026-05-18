'use client';

import { useState } from 'react';
import UploadImage from '@/components/UploadImage';

export default function AdminPanel() {
  const [memberImageUrl, setMemberImageUrl] = useState('');
  const [galleryImageUrl, setGalleryImageUrl] = useState('');
  const [message, setMessage] = useState('');

  async function createMember(formData: FormData) {
    setMessage('');
    const response = await fetch('/api/members', {
      method: 'POST',
      body: JSON.stringify({
        full_name: formData.get('full_name'),
        role: formData.get('role'),
        bio: formData.get('bio'),
        is_living: formData.get('is_living') === 'on',
        profile_image_url: memberImageUrl
      })
    });

    setMessage(response.ok ? 'Member saved.' : 'Could not save member.');
  }

  async function createNews(formData: FormData) {
    setMessage('');
    const response = await fetch('/api/news', {
      method: 'POST',
      body: JSON.stringify({
        title: formData.get('title'),
        body: formData.get('body')
      })
    });

    setMessage(response.ok ? 'News published.' : 'Could not publish news.');
  }

  async function createGalleryImage(formData: FormData) {
    setMessage('');
    const response = await fetch('/api/gallery', {
      method: 'POST',
      body: JSON.stringify({
        title: formData.get('title'),
        caption: formData.get('caption'),
        image_url: galleryImageUrl
      })
    });

    setMessage(response.ok ? 'Gallery image saved.' : 'Could not save gallery image.');
  }

  return (
    <div className="space-y-8">
      {message && <div className="rounded-lg bg-emerald-50 p-4 font-bold text-emerald-800">{message}</div>}

      <form action={createMember} className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold">Add family member</h2>
        <input name="full_name" placeholder="Full name" className="w-full rounded-lg border px-4 py-3" required />
        <input name="role" placeholder="Family role" className="w-full rounded-lg border px-4 py-3" />
        <textarea name="bio" placeholder="Short biography" className="min-h-28 w-full rounded-lg border px-4 py-3" />
        <label className="flex items-center gap-3 font-semibold">
          <input name="is_living" type="checkbox" defaultChecked /> Living member
        </label>
        <UploadImage onUploaded={setMemberImageUrl} />
        {memberImageUrl && <p className="text-sm text-slate-600">Uploaded: {memberImageUrl}</p>}
        <button className="rounded-full bg-family-green px-6 py-3 font-bold text-white">Save member</button>
      </form>

      <form action={createNews} className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold">Publish news</h2>
        <input name="title" placeholder="News title" className="w-full rounded-lg border px-4 py-3" required />
        <textarea name="body" placeholder="News body" className="min-h-32 w-full rounded-lg border px-4 py-3" required />
        <button className="rounded-full bg-family-green px-6 py-3 font-bold text-white">Publish</button>
      </form>

      <form action={createGalleryImage} className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold">Add gallery image</h2>
        <input name="title" placeholder="Image title" className="w-full rounded-lg border px-4 py-3" required />
        <input name="caption" placeholder="Caption" className="w-full rounded-lg border px-4 py-3" />
        <UploadImage onUploaded={setGalleryImageUrl} />
        {galleryImageUrl && <p className="text-sm text-slate-600">Uploaded: {galleryImageUrl}</p>}
        <button className="rounded-full bg-family-green px-6 py-3 font-bold text-white">Save image</button>
      </form>
    </div>
  );
}
