import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface HomepageCard {
  id: number;
  title: string;
  content: string;
  link_url?: string;
  display_order: number;
  is_active: boolean;
}

const emptyCard = {
  title: '',
  content: '',
  link_url: '',
  display_order: 0,
  is_active: true
};

const ManageHomepageCards: React.FC = () => {
  const [cards, setCards] = useState<HomepageCard[]>([]);
  const [newCard, setNewCard] = useState(emptyCard);
  const [editingCard, setEditingCard] = useState<HomepageCard | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      const response = await axios.get('/api/homepage-cards/admin/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCards(response.data);
    } catch (error) {
      console.error('Error fetching homepage cards:', error);
      setMessage('Could not load homepage cards');
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.post('/api/homepage-cards', newCard, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewCard(emptyCard);
      setMessage('Homepage card added successfully!');
      fetchCards();
    } catch (error: any) {
      setMessage('Error adding card: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;

    setLoading(true);
    setMessage('');

    try {
      await axios.put(`/api/homepage-cards/${editingCard.id}`, editingCard, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditingCard(null);
      setMessage('Homepage card updated successfully!');
      fetchCards();
    } catch (error: any) {
      setMessage('Error updating card: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCard = async (id: number) => {
    if (!confirm('Delete this homepage card?')) return;

    try {
      await axios.delete(`/api/homepage-cards/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Homepage card deleted successfully!');
      fetchCards();
    } catch (error: any) {
      setMessage('Error deleting card: ' + (error.response?.data?.error || error.message));
    }
  };

  const activeForm = editingCard || newCard;
  const setActiveForm = (updates: Partial<typeof newCard>) => {
    if (editingCard) {
      setEditingCard({ ...editingCard, ...updates });
    } else {
      setNewCard({ ...newCard, ...updates });
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Homepage Cards</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={editingCard ? handleUpdateCard : handleAddCard} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{editingCard ? 'Edit Card' : 'Add New Card'}</h3>

        <input
          type="text"
          placeholder="Card Title"
          value={activeForm.title}
          onChange={(e) => setActiveForm({ title: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />

        <textarea
          placeholder="Card Content"
          value={activeForm.content}
          onChange={(e) => setActiveForm({ content: e.target.value })}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />

        <input
          type="text"
          placeholder="Card Link URL, for example /about-family"
          value={activeForm.link_url || ''}
          onChange={(e) => setActiveForm({ link_url: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="number"
            placeholder="Display Order"
            value={activeForm.display_order}
            onChange={(e) => setActiveForm({ display_order: Number(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />

          <label className="flex items-center gap-3 px-4 py-2 border border-gray-300 rounded-lg text-gray-700">
            <input
              type="checkbox"
              checked={activeForm.is_active}
              onChange={(e) => setActiveForm({ is_active: e.target.checked })}
            />
            Show this card on homepage
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : editingCard ? 'Save Card' : 'Add Card'}
          </button>
          {editingCard && (
            <button
              type="button"
              onClick={() => setEditingCard(null)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Current Cards</h3>
        {cards.length === 0 ? (
          <p className="text-gray-600">No homepage cards yet. The homepage will use generated fallback cards.</p>
        ) : (
          cards.map((card) => (
            <div key={card.id} className="bg-white p-4 rounded-lg shadow-md flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h4 className="font-bold text-gray-800">{card.title}</h4>
                  <span className={`text-xs px-2 py-1 rounded ${card.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {card.is_active ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mt-1">{card.content}</p>
                {card.link_url && <p className="text-blue-600 text-xs mt-2">Link: {card.link_url}</p>}
                <p className="text-gray-500 text-xs mt-2">Order: {card.display_order}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingCard(card)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteCard(card.id)}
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

export default ManageHomepageCards;
