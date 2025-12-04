import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { db, DB_KEYS } from '../../services/db'
import jsPDF from 'jspdf'
import QRCode from 'qrcode'
import { CheckCircleIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'

export default function RegistrationConfirmation() {
    const { eventId } = useParams()
    const { user } = useAuth()
    const navigate = useNavigate()
    const [event, setEvent] = useState(null)
    const [registration, setRegistration] = useState(null)
    const [qrCodeUrl, setQrCodeUrl] = useState('')

    useEffect(() => {
        loadEventAndRegistration()
    }, [eventId, user])

    const loadEventAndRegistration = () => {
        const events = db.get(DB_KEYS.EVENTS)
        const foundEvent = events.find(e => e.id === eventId)

        if (foundEvent && user) {
            setEvent(foundEvent)
            const userReg = foundEvent.registrations?.find(r => r.userId === user.id)
            setRegistration(userReg)

            if (userReg) {
                generateQRCode(userReg)
            }
        }
    }

    const generateQRCode = async (reg) => {
        const qrData = JSON.stringify({
            studentId: user.id,
            studentName: user.name,
            eventId: event?.id || eventId,
            eventTitle: event?.title || 'Event',
            registrationTime: reg.registeredAt,
            status: reg.status,
            confirmationCode: reg.confirmationCode || `REG-${Date.now()}`
        })

        try {
            const url = await QRCode.toDataURL(qrData, {
                width: 300,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            })
            setQrCodeUrl(url)
        } catch (err) {
            console.error('Error generating QR code:', err)
        }
    }

    const downloadPDF = async () => {
        if (!event || !registration || !qrCodeUrl) return

        const doc = new jsPDF()

        // Header
        doc.setFontSize(24)
        doc.setTextColor(79, 70, 229) // Indigo
        doc.text('Event Registration Confirmation', 105, 20, { align: 'center' })

        // Line separator
        doc.setDrawColor(79, 70, 229)
        doc.setLineWidth(0.5)
        doc.line(20, 25, 190, 25)

        // Event Details
        doc.setFontSize(16)
        doc.setTextColor(0, 0, 0)
        doc.text('Event Details', 20, 40)

        doc.setFontSize(12)
        doc.text(`Event: ${event.title}`, 20, 50)
        doc.text(`Date: ${event.date}`, 20, 58)
        doc.text(`Time: ${event.time}`, 20, 66)
        doc.text(`Location: ${event.location}`, 20, 74)

        // Student Details
        doc.setFontSize(16)
        doc.text('Student Details', 20, 90)

        doc.setFontSize(12)
        doc.text(`Name: ${user.name}`, 20, 100)
        doc.text(`Email: ${user.email}`, 20, 108)
        doc.text(`Department: ${user.department || 'N/A'}`, 20, 116)

        // Registration Details
        doc.setFontSize(16)
        doc.text('Registration Details', 20, 132)

        doc.setFontSize(12)
        doc.text(`Registration Time: ${new Date(registration.registeredAt).toLocaleString()}`, 20, 142)
        doc.text(`Status: ${registration.status}`, 20, 150)
        doc.text(`Confirmation Code: ${registration.confirmationCode || `REG-${Date.now()}`}`, 20, 158)

        // QR Code
        doc.setFontSize(14)
        doc.text('Scan QR Code for Verification', 105, 175, { align: 'center' })
        doc.addImage(qrCodeUrl, 'PNG', 75, 180, 60, 60)

        // Footer
        doc.setFontSize(10)
        doc.setTextColor(100, 100, 100)
        doc.text('CPI Smart Campus System', 105, 280, { align: 'center' })
        doc.text('Please present this document at the event venue', 105, 285, { align: 'center' })

        doc.save(`${event.title}_Registration.pdf`)
    }

    if (!event || !registration) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Loading registration details...</p>
            </div>
        )
    }

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden">
                {/* Success Header */}
                <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-8 text-center">
                    <CheckCircleIcon className="h-16 w-16 text-white mx-auto mb-4" />
                    <h2 className="text-3xl font-bold text-white mb-2">Registration Successful!</h2>
                    <p className="text-green-50">You're all set for the event</p>
                </div>

                {/* Event Details */}
                <div className="px-6 py-8 space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Event Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Event Name</p>
                                <p className="font-medium text-gray-900 dark:text-white">{event.title}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Date & Time</p>
                                <p className="font-medium text-gray-900 dark:text-white">{event.date} at {event.time}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Location</p>
                                <p className="font-medium text-gray-900 dark:text-white">{event.location}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                                <p className="font-medium text-green-600 dark:text-green-400">{registration.status}</p>
                            </div>
                        </div>
                    </div>

                    {/* QR Code */}
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 text-center">Your Registration QR Code</h3>
                        <div className="flex justify-center">
                            {qrCodeUrl && (
                                <div className="bg-white p-4 rounded-lg shadow-inner">
                                    <img src={qrCodeUrl} alt="Registration QR Code" className="w-64 h-64" />
                                </div>
                            )}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-4">
                            Present this QR code at the event venue for quick check-in
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6 flex gap-4">
                        <button
                            onClick={downloadPDF}
                            className="flex-1 flex items-center justify-center px-4 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium"
                        >
                            <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                            Download PDF Certificate
                        </button>
                        <Link
                            to="/events"
                            className="flex-1 flex items-center justify-center px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 font-medium"
                        >
                            Back to Events
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
