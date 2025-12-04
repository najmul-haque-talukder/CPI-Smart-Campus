import { useState, useEffect } from 'react'
import { db, DB_KEYS } from '../../services/db'
import { useAuth } from '../../context/AuthContext'
import { ChatBubbleLeftRightIcon, ClockIcon } from '@heroicons/react/24/outline'

export default function MyComplaints() {
    const { user } = useAuth()
    const [complaints, setComplaints] = useState([])
    const [filter, setFilter] = useState('All')

    useEffect(() => {
        loadComplaints()
    }, [user])

    const loadComplaints = () => {
        const allComplaints = db.get(DB_KEYS.COMPLAINTS)
        const myComplaints = allComplaints.filter(c => c.studentId === user?.id)
        setComplaints(myComplaints)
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
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Complaints</h2>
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

            <div className="space-y-4">
                {filteredComplaints.map((complaint) => (
                    <div key={complaint.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">{complaint.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Category: {complaint.category} • Priority: {complaint.priority || 'Normal'}
                                </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(complaint.status)}`}>
                                {complaint.status}
                            </span>
                        </div>

                        <p className="text-gray-600 dark:text-gray-300 mb-4">{complaint.description}</p>

                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4">
                            <ClockIcon className="h-4 w-4 mr-1" />
                            Submitted: {new Date(complaint.createdAt).toLocaleString()}
                        </div>

                        {complaint.reply && (
                            <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                                <div className="flex items-start">
                                    <ChatBubbleLeftRightIcon className="h-5 w-5 text-indigo-500 mr-2 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">Teacher Reply:</p>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{complaint.reply}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                            Replied by {complaint.repliedByName} on {new Date(complaint.repliedAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {filteredComplaints.length === 0 && (
                    <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
                        <p className="text-gray-500 dark:text-gray-400">No complaints found.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
