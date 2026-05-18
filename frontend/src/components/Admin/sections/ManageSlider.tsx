import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Slide {
  id: number;
  title: string;
  content: string;
  image_url: string;
  image_fit?: 'auto' | 'cover' | 'contain';
  display_order: number;
  is_active: boolean;
}

type ImageFit = 'auto' | 'cover' | 'contain';

interface SlideForm {
  title: string;
  content: string;
  image_url: string;
  image_fit: ImageFit;
  display_order: number;
  is_active: boolean;
}

const ManageSlider: React.FC = () => {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [newSlide, setNewSlide] = useState<SlideForm>({ title: '', content: '', image_url: '', image_fit: 'auto', display_order: 0, is_active: true });
  const [editingSlide, setEditingSlide] = useState<Slide | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const response = await axios.get('/api/slides');
      setSlides(response.data);
    } catch (error) {
      console.error('Error fetching slides:', error);
    }
  };

  const handleAddSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/slides', newSlide, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Slide added successfully!');
      setNewSlide({ title: '', content: '', image_url: '', image_fit: 'auto', display_order: 0, is_active: true });
      fetchSlides();
    } catch (error: any) {
      setMessage('Error adding slide: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;

    setLoading(true);
    setMessage('');

    try {
      await axios.put(`/api/slides/${editingSlide.id}`, editingSlide, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Slide updated successfully!');
      setEditingSlide(null);
      fetchSlides();
    } catch (error: any) {
      setMessage('Error updating slide: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlide = async (id: number) => {
    if (!confirm('Are you sure you want to delete this slide?')) return;

    try {
      await axios.delete(`/api/slides/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Slide deleted successfully!');
      fetchSlides();
    } catch (error: any) {
      setMessage('Error deleting slide: ' + (error.response?.data?.error || error.message));
    }
  };

  const activeSlide = editingSlide || newSlide;
  const setActiveSlide = (updates: Partial<typeof newSlide>) => {
    if (editingSlide) {
      setEditingSlide({ ...editingSlide, ...updates });
    } else {
      setNewSlide({ ...newSlide, ...updates });
    }
  };

  const handleImageUpload = async (file: File | null) => {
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
      setActiveSlide({ image_url: response.data.url });
      setMessage('Image uploaded successfully!');
    } catch (error: any) {
      setMessage('Error uploading image: ' + (error.response?.data?.error || error.message));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Manage Slider</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={editingSlide ? handleUpdateSlide : handleAddSlide} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{editingSlide ? 'Edit Slide' : 'Add New Slide'}</h3>

        <input
          type="text"
          placeholder="Slide Title"
          value={activeSlide.title}
          onChange={(e) => setActiveSlide({ title: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />

        <textarea
          placeholder="Slide Content"
          value={activeSlide.content}
          onChange={(e) => setActiveSlide({ content: e.target.value })}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-gray-700">Image Fit</span>
          <select
            value={activeSlide.image_fit || 'auto'}
            onChange={(e) => setActiveSlide({ image_fit: e.target.value as 'auto' | 'cover' | 'contain' })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="auto">Auto: portrait full image, landscape cover</option>
            <option value="cover">Cover: fills slider, may crop edges</option>
            <option value="contain">Contain: shows full image</option>
          </select>
        </label>

        <input
          type="text"
          placeholder="Image URL"
          value={activeSlide.image_url}
          onChange={(e) => setActiveSlide({ image_url: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />

        <div className="rounded-lg border border-dashed border-gray-300 p-4">
          <label className="block text-sm font-bold text-gray-700 mb-2">Upload Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-700"
          />
          <p className="mt-2 text-xs text-gray-500">
            Uploads are saved to /uploads and the image URL is filled automatically. Max size: 5MB.
          </p>
          {uploading && <p className="mt-2 text-sm font-semibold text-blue-600">Uploading image...</p>}
          {activeSlide.image_url && (
            <img src={activeSlide.image_url} alt="Slide preview" className="mt-4 h-40 w-full rounded-lg object-cover" />
          )}
        </div>

        <input
          type="number"
          placeholder="Display Order"
          value={activeSlide.display_order}
          onChange={(e) => setActiveSlide({ display_order: Number(e.target.value) })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />

        <label className="flex items-center gap-3 rounded-lg border border-gray-300 px-4 py-2 text-gray-700">
          <input
            type="checkbox"
            checked={activeSlide.is_active}
            onChange={(e) => setActiveSlide({ is_active: e.target.checked })}
          />
          Show this slide on homepage
        </label>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : editingSlide ? 'Save Slide' : 'Add Slide'}
          </button>
          {editingSlide && (
            <button
              type="button"
              onClick={() => setEditingSlide(null)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Current Slides</h3>
        {slides.length === 0 ? (
          <p className="text-gray-600">No slides yet. Create one above.</p>
        ) : (
          slides.map((slide) => (
            <div key={slide.id} className="bg-white p-4 rounded-lg shadow-md flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
              <div>
                <div className="flex items-center gap-3">
                  <h4 className="font-bold text-gray-800">{slide.title}</h4>
                  <span className={`text-xs px-2 py-1 rounded ${slide.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {slide.is_active ? 'Visible' : 'Hidden'}
                  </span>
                  <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-700">
                    Fit: {slide.image_fit || 'auto'}
                  </span>
                </div>
                <p className="text-gray-600 text-sm">{slide.content}</p>
                <p className="text-gray-500 text-xs">Order: {slide.display_order}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingSlide(slide)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteSlide(slide.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageSlider;
