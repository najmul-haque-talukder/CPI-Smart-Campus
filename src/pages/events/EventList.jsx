import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useEvent } from '../../context/EventContext'
import { useAuth } from '../../context/AuthContext'
import { CalendarIcon, MapPinIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'

export default function EventList() {
    const { events, addEvent, deleteEvent } = useEvent()
    const { user } = useAuth()
    const [showForm, setShowForm] = useState(false)
    const [newEvent, setNewEvent] = useState({
        title: '',
        date: '',
        time: '',
        location: '',
        description: '',
        seats: 50,
        image: null
    })

    const handleImageUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert('Image size should be less than 2MB')
                return
            }
            const reader = new FileReader()
            reader.onloadend = () => {
                setNewEvent({ ...newEvent, image: reader.result })
            }
            reader.readAsDataURL(file)
        }
    }

    const handleCreate = (e) => {
        e.preventDefault()
        addEvent(newEvent)
        setShowForm(false)
        setNewEvent({ title: '', date: '', time: '', location: '', description: '', seats: 50, image: null })
    }

    const isAdmin = user?.role === 'admin' || user?.role === 'teacher'

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Upcoming Events</h2>
                {isAdmin && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Create Event
                    </button>
                )}
            </div>

            {showForm && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Create New Event</h3>
                    <form onSubmit={handleCreate} className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <input
                            type="text"
                            placeholder="Event Title"
                            required
                            value={newEvent.title}
                            onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                            className="col-span-2 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                        />
                        <input
                            type="date"
                            required
                            value={newEvent.date}
                            onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                            className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                        />
                        <input
                            type="time"
                            required
                            value={newEvent.time}
                            onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                            className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                        />
                        <input
                            type="text"
                            placeholder="Location"
                            required
                            value={newEvent.location}
                            onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                            className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                        />
                        <input
                            type="number"
                            placeholder="Seats"
                            required
                            value={newEvent.seats}
                            onChange={(e) => setNewEvent({ ...newEvent, seats: parseInt(e.target.value) })}
                            className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                        />
                        <textarea
                            placeholder="Description"
                            required
                            value={newEvent.description}
                            onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                            className="col-span-2 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                            rows={3}
                        />
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Event Image (Optional)
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="block w-full text-sm text-gray-500 dark:text-gray-400
                                    file:mr-4 file:py-2 file:px-4
                                    file:rounded-md file:border-0
                                    file:text-sm file:font-semibold
                                    file:bg-indigo-50 file:text-indigo-700
                                    hover:file:bg-indigo-100
                                    dark:file:bg-indigo-900 dark:file:text-indigo-300"
                            />
                            {newEvent.image && (
                                <img src={newEvent.image} alt="Preview" className="mt-2 h-32 w-auto rounded" />
                            )}
                        </div>
                        <div className="col-span-2 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                            >
                                Save Event
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                    <div key={event.id} className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg flex flex-col relative">
                        {event.image && (
                            <img src={event.image} alt={event.title} className="w-full h-48 object-cover" />
                        )}
                        {isAdmin && (
                            <button
                                onClick={() => deleteEvent(event.id)}
                                className="absolute top-2 right-2 p-1 text-red-500 hover:bg-red-50 rounded-full"
                            >
                                <TrashIcon className="h-5 w-5" />
                            </button>
                        )}
                        <div className="px-4 py-5 sm:p-6 flex-1">
                            <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white truncate">
                                {event.title}
                            </h3>
                            <div className="mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400">
                                <p>{event.description}</p>
                            </div>
                            <div className="mt-4 flex items-center text-sm text-gray-500 dark:text-gray-400">
                                <CalendarIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
                                <p>{event.date} at {event.time}</p>
                            </div>
                            <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400">
                                <MapPinIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
                                <p>{event.location}</p>
                            </div>
                            <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                Seats: {event.registrations?.length || 0} / {event.seats}
                            </div>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-900 px-4 py-4 sm:px-6">
                            <Link
                                to={`/events/${event.id}`}
                                className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500"
                            >
                                View Details &rarr;
                            </Link>
                        </div>
                    </div>
                ))}
                {events.length === 0 && (
                    <p className="text-gray-500 dark:text-gray-400 col-span-full text-center py-10">No upcoming events.</p>
                )}
            </div>
        </div>
    )
}
