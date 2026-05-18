import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  time?: string;
  location: string;
}

const emptyEvent = { title: '', description: '', date: '', time: '', location: '' };

const ManageEvents: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [newEvent, setNewEvent] = useState(emptyEvent);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('/api/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/events', newEvent);
      setMessage('Event created successfully!');
      setNewEvent(emptyEvent);
      fetchEvents();
    } catch (error: any) {
      setMessage('Error creating event: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    setLoading(true);
    setMessage('');

    try {
      await axios.put(`/api/events/${editingEvent.id}`, editingEvent);
      setMessage('Event updated successfully!');
      setEditingEvent(null);
      fetchEvents();
    } catch (error: any) {
      setMessage('Error updating event: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (!confirm('Delete this event?')) return;

    try {
      await axios.delete(`/api/events/${id}`);
      setMessage('Event deleted!');
      fetchEvents();
    } catch (error: any) {
      setMessage('Error deleting event: ' + (error.response?.data?.error || error.message));
    }
  };

  const activeEvent = editingEvent || newEvent;
  const setActiveEvent = (updates: Partial<typeof emptyEvent>) => {
    if (editingEvent) {
      setEditingEvent({ ...editingEvent, ...updates });
    } else {
      setNewEvent({ ...newEvent, ...updates });
    }
  };

  const startEditing = (event: Event) => {
    setEditingEvent({
      ...event,
      date: event.date ? event.date.slice(0, 10) : '',
      time: event.time || ''
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Manage Events</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') || message.includes('deleted') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={editingEvent ? handleUpdateEvent : handleAddEvent} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{editingEvent ? 'Edit Event' : 'Add Event'}</h3>

        <input
          type="text"
          placeholder="Event Title"
          value={activeEvent.title}
          onChange={(e) => setActiveEvent({ title: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />

        <textarea
          placeholder="Description"
          value={activeEvent.description}
          onChange={(e) => setActiveEvent({ description: e.target.value })}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="date"
            value={activeEvent.date}
            onChange={(e) => setActiveEvent({ date: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            required
          />

          <input
            type="time"
            value={activeEvent.time || ''}
            onChange={(e) => setActiveEvent({ time: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
        </div>

        <input
          type="text"
          placeholder="Location"
          value={activeEvent.location}
          onChange={(e) => setActiveEvent({ location: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : editingEvent ? 'Save Event' : 'Create Event'}
          </button>
          {editingEvent && (
            <button
              type="button"
              onClick={() => setEditingEvent(null)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Events</h3>
        {events.length === 0 ? (
          <p className="text-gray-600">No events yet.</p>
        ) : (
          events.map((event) => (
            <div key={event.id} className="bg-white p-4 rounded-lg shadow-md">
              <h4 className="font-bold text-gray-800">{event.title}</h4>
              <p className="text-gray-600 text-sm">{event.description}</p>
              <p className="text-gray-500 text-sm mt-2">
                📅 {new Date(event.date).toLocaleDateString()}
                {event.time ? ` · ${event.time}` : ''}
                {event.location ? ` | 📍 ${event.location}` : ''}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => startEditing(event)}
                  className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteEvent(event.id)}
                  className="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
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

export default ManageEvents;
