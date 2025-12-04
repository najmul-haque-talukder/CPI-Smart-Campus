import { useState, useEffect } from 'react'
import { db, DB_KEYS } from '../../services/db'
import { useAuth } from '../../context/AuthContext'
import { useGlobal } from '../../context/GlobalContext'
import { Dialog } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import ImageLightbox from '../../components/ImageLightbox'

export default function TeacherComplaints() {
    const { user } = useAuth()
    const { notify, addNotification } = useGlobal()
    const [complaints, setComplaints] = useState([])
    const [filter, setFilter] = useState('All')
    const [selectedComplaint, setSelectedComplaint] = useState(null)
    const [reply, setReply] = useState('')
    const [newStatus, setNewStatus] = useState('')
    const [lightboxImage, setLightboxImage] = useState(null)

    useEffect(() => {
        loadComplaints()
    }, [])

    const loadComplaints = () => {
        const allComplaints = db.get(DB_KEYS.COMPLAINTS)
        setComplaints(allComplaints)
    }

    const handleUpdateComplaint = () => {
        if (!selectedComplaint) return

        const updates = {}
        if (newStatus) updates.status = newStatus
        if (reply.trim()) {
            updates.reply = reply
            updates.repliedBy = user.id
            updates.repliedByName = user.name
            updates.repliedAt = new Date().toISOString()
        }

        db.update(DB_KEYS.COMPLAINTS, selectedComplaint.id, updates)

        // Send notification to student
        if (reply.trim() || newStatus) {
            addNotification(
                selectedComplaint.studentId,
                'complaint_update',
                `Your complaint "${selectedComplaint.title}" has been updated by ${user.name}`,
                selectedComplaint.id
            )
        }

        notify('Complaint updated successfully', 'success')
        setSelectedComplaint(null)
        setReply('')
        setNewStatus('')
        loadComplaints()
    }

    const filteredComplaints = complaints.filter(c =>
        filter === 'All' || c.status === filter
    )

    const getStatusColor = (status) => {
        switch (status) {
            case 'New': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
            case 'In Review': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
            case 'Resolved': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
            case 'Rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All Student Complaints</h2>
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                >
                    <option value="All">All Status</option>
                    <option value="New">New</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Student</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {filteredComplaints.map((complaint) => (
                            <tr key={complaint.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{complaint.title}</td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{complaint.studentName || 'Anonymous'}</td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{complaint.category}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(complaint.status)}`}>
                                        {complaint.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                    {new Date(complaint.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                    <button
                                        onClick={() => {
                                            setSelectedComplaint(complaint)
                                            setNewStatus(complaint.status)
                                            setReply(complaint.reply || '')
                                        }}
                                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 text-sm font-medium"
                                    >
                                        View/Reply
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredComplaints.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400">No complaints found.</p>
                    </div>
                )}
            </div>

            {/* Complaint Detail Modal */}
            <Dialog open={!!selectedComplaint} onClose={() => setSelectedComplaint(null)} className="relative z-50">
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Dialog.Panel className="mx-auto max-w-2xl w-full bg-white dark:bg-gray-800 rounded-lg shadow-xl">
                        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                            <Dialog.Title className="text-lg font-medium text-gray-900 dark:text-white">
                                Complaint Details
                            </Dialog.Title>
                            <button onClick={() => setSelectedComplaint(null)}>
                                <XMarkIcon className="h-6 w-6 text-gray-400 hover:text-gray-500" />
                            </button>
                        </div>

                        {selectedComplaint && (
                            <div className="p-6 space-y-4">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Title</h3>
                                    <p className="mt-1 text-gray-900 dark:text-white">{selectedComplaint.title}</p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</h3>
                                    <p className="mt-1 text-gray-900 dark:text-white">{selectedComplaint.description}</p>
                                </div>

                                {selectedComplaint.image && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Attached Image</h3>
                                        <div
                                            className="cursor-pointer border-2 border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden hover:border-indigo-500 transition-colors"
                                            onClick={() => setLightboxImage(selectedComplaint.image)}
                                        >
                                            <img
                                                src={selectedComplaint.image}
                                                alt="Complaint evidence"
                                                className="w-full h-48 object-cover"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Click to view full size</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Category</h3>
                                        <p className="mt-1 text-gray-900 dark:text-white">{selectedComplaint.category}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Priority</h3>
                                        <p className="mt-1 text-gray-900 dark:text-white">{selectedComplaint.priority || 'Normal'}</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Update Status
                                    </label>
                                    <select
                                        value={newStatus}
                                        onChange={(e) => setNewStatus(e.target.value)}
                                        className="w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                                    >
                                        <option value="New">New</option>
                                        <option value="In Review">In Review</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Reply to Student
                                    </label>
                                    <textarea
                                        value={reply}
                                        onChange={(e) => setReply(e.target.value)}
                                        rows={4}
                                        className="w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                                        placeholder="Enter your reply..."
                                    />
                                </div>

                                <div className="flex justify-end gap-2 pt-4">
                                    <button
                                        onClick={() => setSelectedComplaint(null)}
                                        className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleUpdateComplaint}
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                    >
                                        Update Complaint
                                    </button>
                                </div>
                            </div>
                        )}
                    </Dialog.Panel>
                </div>
            </Dialog>

            {/* Image Lightbox */}
            <ImageLightbox
                imageUrl={lightboxImage}
                onClose={() => setLightboxImage(null)}
            />
        </div>
    )
}
