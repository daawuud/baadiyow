import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageHomepage: React.FC = () => {
  const [content, setContent] = useState({
    hero_title: '',
    hero_description: '',
    hero_image_url: '',
    hero_button1_text: '',
    hero_button1_link: '',
    hero_button2_text: '',
    hero_button2_link: ''
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await axios.get('/api/homepage');
      setContent(response.data);
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContent(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.put('/api/homepage', content, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Homepage content updated successfully!');
    } catch (error: any) {
      setMessage('Error updating content: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleHeroImageUpload = async (file: File | null) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    setMessage('');

    try {
      const response = await axios.post('/api/uploads/image', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setContent(prev => ({ ...prev, hero_image_url: response.data.url }));
      setMessage('Hero image uploaded successfully!');
    } catch (error: any) {
      setMessage('Error uploading hero image: ' + (error.response?.data?.error || error.message));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Manage Homepage</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <div>
          <label className="block text-gray-700 font-bold mb-2">Hero Title</label>
          <input
            type="text"
            name="hero_title"
            value={content.hero_title}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="Main hero title"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-bold mb-2">Hero Description</label>
          <textarea
            name="hero_description"
            value={content.hero_description}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="Hero section description"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-bold mb-2">Hero Image URL</label>
          <input
            type="text"
            name="hero_image_url"
            value={content.hero_image_url}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="/uploads/hero-image.jpg or https://example.com/image.jpg"
          />
          <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-4">
            <label className="block text-sm font-bold text-gray-700 mb-2">Upload Hero Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleHeroImageUpload(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-700"
            />
            <p className="mt-2 text-xs text-gray-500">
              Uploads are saved to /uploads and the hero image URL is filled automatically. Max size: 5MB.
            </p>
            {uploading && <p className="mt-2 text-sm font-semibold text-blue-600">Uploading image...</p>}
            {content.hero_image_url && (
              <img src={content.hero_image_url} alt="Hero preview" className="mt-4 h-48 w-full rounded-lg object-cover" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-bold mb-2">Button 1 Text</label>
            <input
              type="text"
              name="hero_button1_text"
              value={content.hero_button1_text}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-bold mb-2">Button 1 Link</label>
            <input
              type="text"
              name="hero_button1_link"
              value={content.hero_button1_link}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-bold mb-2">Button 2 Text</label>
            <input
              type="text"
              name="hero_button2_text"
              value={content.hero_button2_text}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-bold mb-2">Button 2 Link</label>
            <input
              type="text"
              name="hero_button2_link"
              value={content.hero_button2_link}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default ManageHomepage;
