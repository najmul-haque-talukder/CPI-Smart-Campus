import { useParams, useNavigate } from 'react-router-dom'
import { useEvent } from '../../context/EventContext'
import { useAuth } from '../../context/AuthContext'
import { db, DB_KEYS } from '../../services/db'
import { CalendarIcon, MapPinIcon, UserGroupIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import jsPDF from 'jspdf'

export default function EventDetails() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { events, registerForEvent } = useEvent()
    const { user } = useAuth()

    const event = events.find(e => e.id === id)

    if (!event) {
        return <div className="text-center py-10">Event not found</div>
    }

    const isRegistered = event.registrations?.some(r => r.userId === user?.id)
    const isFull = (event.registrations?.length || 0) >= event.seats
    const isAdmin = user?.role === 'admin' || user?.role === 'teacher'

    const handleRegister = () => {
        const success = registerForEvent(event.id)
        if (success) {
            // Add confirmation code to the registration
            const allEvents = db.get(DB_KEYS.EVENTS)
            const updatedEvent = allEvents.find(e => e.id === event.id)
            const userReg = updatedEvent.registrations.find(r => r.userId === user.id)
            if (userReg && !userReg.confirmationCode) {
                const confirmationCode = `REG-${Date.now()}-${user.id.slice(0, 4)}`
                const updatedRegistrations = updatedEvent.registrations.map(r =>
                    r.userId === user.id ? { ...r, confirmationCode } : r
                )
                db.update(DB_KEYS.EVENTS, event.id, { registrations: updatedRegistrations })
            }
            // Redirect to confirmation page
            navigate(`/events/${event.id}/confirmation`)
        }
    }

    const downloadCertificate = () => {
        // Mock PDF generation
        const doc = new jsPDF()
        doc.setFontSize(22)
        doc.text('Certificate of Participation', 105, 40, { align: 'center' })
        doc.setFontSize(16)
        doc.text(`This is to certify that`, 105, 60, { align: 'center' })
        doc.setFontSize(20)
        doc.text(user.name, 105, 75, { align: 'center' })
        doc.setFontSize(16)
        doc.text(`has successfully participated in`, 105, 90, { align: 'center' })
        doc.setFontSize(18)
        doc.text(event.title, 105, 105, { align: 'center' })
        doc.setFontSize(12)
        doc.text(`Date: ${event.date}`, 105, 120, { align: 'center' })
        doc.save(`${event.title}_Certificate.pdf`)
    }

    return (
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
                <h3 className="text-2xl font-bold leading-6 text-gray-900 dark:text-white">
                    {event.title}
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
                    {event.description}
                </p>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-5 sm:px-6">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                    <div className="sm:col-span-1">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center">
                            <CalendarIcon className="h-5 w-5 mr-2" /> Date & Time
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900 dark:text-white">{event.date} at {event.time}</dd>
                    </div>
                    <div className="sm:col-span-1">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center">
                            <MapPinIcon className="h-5 w-5 mr-2" /> Location
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900 dark:text-white">{event.location}</dd>
                    </div>
                    <div className="sm:col-span-1">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center">
                            <UserGroupIcon className="h-5 w-5 mr-2" /> Availability
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                            {event.registrations?.length || 0} / {event.seats} Registered
                        </dd>
                    </div>
                    <div className="sm:col-span-2">
                        <div className="flex gap-4 mt-4">
                            {!isRegistered && !isFull && (
                                <button
                                    onClick={handleRegister}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Register Now
                                </button>
                            )}
                            {isRegistered && (
                                <div className="flex gap-4">
                                    <span className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 dark:bg-green-900 dark:text-green-300">
                                        Registered
                                    </span>
                                    <button
                                        onClick={downloadCertificate}
                                        className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
                                    >
                                        <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                        Download Certificate
                                    </button>
                                </div>
                            )}
                            {!isRegistered && isFull && (
                                <span className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 dark:bg-red-900 dark:text-red-300">
                                    Event Full
                                </span>
                            )}
                        </div>
                    </div>
                </dl>
            </div>

            {isAdmin && (
                <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-5 sm:px-6">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Registered Participants</h4>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Registered At</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {event.registrations?.map((reg, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{reg.userName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(reg.registeredAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{reg.status}</td>
                                    </tr>
                                ))}
                                {(!event.registrations || event.registrations.length === 0) && (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">No registrations yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
