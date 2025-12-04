import { useState, useEffect } from 'react'
import { db, DB_KEYS } from '../../services/db'
import { useAuth } from '../../context/AuthContext'
import { useGlobal } from '../../context/GlobalContext'
import clsx from 'clsx'
import {
    CheckCircleIcon,
    XCircleIcon,
    ClockIcon,
    FunnelIcon,
    ChartBarIcon
} from '@heroicons/react/24/outline'

export default function ComplaintAdmin() {
    const { user } = useAuth()
    const { notify, logAction } = useGlobal()
    const [complaints, setComplaints] = useState([])
    const [filter, setFilter] = useState({ category: 'All', status: 'All', priority: 'All' })
    const [showAnalytics, setShowAnalytics] = useState(false)

    useEffect(() => {
        loadComplaints()
    }, [])

    const loadComplaints = () => {
        const data = db.get(DB_KEYS.COMPLAINTS)
        setComplaints(data)
    }

    const updateStatus = (id, newStatus) => {
        const updated = db.update(DB_KEYS.COMPLAINTS, id, { status: newStatus })
        if (updated) {
            logAction('Update Complaint Status', user.id, { complaintId: id, status: newStatus })
            notify(`Complaint marked as ${newStatus}`, 'success')
            loadComplaints()
        }
    }

    const filteredComplaints = complaints.filter(c => {
        return (filter.category === 'All' || c.category === filter.category) &&
            (filter.status === 'All' || c.status === filter.status) &&
            (filter.priority === 'All' || c.priority === filter.priority)
    })

    // Analytics
    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'New').length,
        resolved: complaints.filter(c => c.status === 'Resolved').length,
        highPriority: complaints.filter(c => c.priority === 'High' || c.priority === 'Urgent').length
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Complaint Management</h2>
                <button
                    onClick={() => setShowAnalytics(!showAnalytics)}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                    <ChartBarIcon className="h-5 w-5 mr-2" />
                    {showAnalytics ? 'Hide Analytics' : 'Show Analytics'}
                </button>
            </div>

            {showAnalytics && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Complaints</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{stats.total}</dd>
                    </div>
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending</dt>
                        <dd className="mt-1 text-3xl font-semibold text-yellow-600">{stats.pending}</dd>
                    </div>
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Resolved</dt>
                        <dd className="mt-1 text-3xl font-semibold text-green-600">{stats.resolved}</dd>
                    </div>
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">High Priority</dt>
                        <dd className="mt-1 text-3xl font-semibold text-red-600">{stats.highPriority}</dd>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
                {/* Filters */}
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex flex-wrap gap-4">
                    <div className="flex items-center">
                        <FunnelIcon className="h-5 w-5 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filters:</span>
                    </div>
                    <select
                        value={filter.category}
                        onChange={(e) => setFilter({ ...filter, category: e.target.value })}
                        className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm p-1"
                    >
                        <option value="All">All Categories</option>
                        <option>Lab Issue</option>
                        <option>Class Issue</option>
                        <option>Campus Environment</option>
                        <option>Harassment</option>
                    </select>
                    <select
                        value={filter.status}
                        onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                        className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm p-1"
                    >
                        <option value="All">All Statuses</option>
                        <option>New</option>
                        <option>In Review</option>
                        <option>Resolved</option>
                        <option>Rejected</option>
                    </select>
                    <select
                        value={filter.priority}
                        onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
                        className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm p-1"
                    >
                        <option value="All">All Priorities</option>
                        <option>Normal</option>
                        <option>High</option>
                        <option>Urgent</option>
                    </select>
                </div>

                <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredComplaints.map((complaint) => (
                        <li key={complaint.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 truncate">
                                        {complaint.title || complaint.category}
                                    </p>
                                    {complaint.isSafeMode && (
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                            Safe Mode
                                        </span>
                                    )}
                                </div>
                                <div className="ml-2 flex-shrink-0 flex gap-2">
                                    <span className={clsx(
                                        "px-2 inline-flex text-xs leading-5 font-semibold rounded-full",
                                        complaint.priority === 'Urgent' ? "bg-red-100 text-red-800" :
                                            complaint.priority === 'High' ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"
                                    )}>
                                        {complaint.priority}
                                    </span>
                                    <span className={clsx(
                                        "px-2 inline-flex text-xs leading-5 font-semibold rounded-full",
                                        complaint.status === 'New' ? "bg-yellow-100 text-yellow-800" :
                                            complaint.status === 'Resolved' ? "bg-green-100 text-green-800" :
                                                complaint.status === 'Rejected' ? "bg-gray-100 text-gray-800" : "bg-blue-100 text-blue-800"
                                    )}>
                                        {complaint.status}
                                    </span>
                                </div>
                            </div>
                            <div className="mt-2 sm:flex sm:justify-between">
                                <div className="sm:flex flex-col">
                                    <p className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                        {complaint.description}
                                    </p>
                                    {complaint.location && (
                                        <p className="mt-1 text-xs text-gray-400">Location: {complaint.location}</p>
                                    )}
                                    <p className="mt-1 text-xs text-gray-400">
                                        By: {complaint.userName} ({complaint.userRole || 'Anonymous'})
                                    </p>
                                </div>
                                <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 gap-2">
                                    {complaint.status === 'New' && (
                                        <button
                                            onClick={() => updateStatus(complaint.id, 'In Review')}
                                            className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 text-xs font-medium"
                                        >
                                            Review
                                        </button>
                                    )}
                                    {complaint.status === 'In Review' && (
                                        <>
                                            <button
                                                onClick={() => updateStatus(complaint.id, 'Resolved')}
                                                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 text-xs font-medium"
                                            >
                                                Resolve
                                            </button>
                                            <button
                                                onClick={() => updateStatus(complaint.id, 'Rejected')}
                                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                    {filteredComplaints.length === 0 && (
                        <li className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                            No complaints found matching filters.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    )
}
