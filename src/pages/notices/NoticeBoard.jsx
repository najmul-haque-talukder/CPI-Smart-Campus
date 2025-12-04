import { useState, useEffect } from 'react'
import { db, DB_KEYS } from '../../services/db'
import { useAuth } from '../../context/AuthContext'
import { useGlobal } from '../../context/GlobalContext'
import { PlusIcon, TrashIcon, MegaphoneIcon, PencilIcon } from '@heroicons/react/24/outline'

export default function NoticeBoard() {
    const { user } = useAuth()
    const { notify, logAction } = useGlobal()
    const [notices, setNotices] = useState([])
    const [settings, setSettings] = useState({ departments: [] })
    const [showForm, setShowForm] = useState(false)
    const [editingNotice, setEditingNotice] = useState(null)

    const [newNotice, setNewNotice] = useState({
        title: '',
        content: '',
        target: 'All',
        department: '',
        priority: 'Normal'
    })

    useEffect(() => {
        loadNotices()
        loadSettings()
    }, [])

    const loadNotices = () => {
        const data = db.get(DB_KEYS.NOTICES)
        setNotices(data)
    }

    const loadSettings = () => {
        const data = db.get(DB_KEYS.SETTINGS)
        setSettings(data)
    }

    const handleCreate = (e) => {
        e.preventDefault()
        const notice = {
            ...newNotice,
            date: new Date().toISOString().split('T')[0],
            postedBy: user.name,
            createdBy: user.id
        }

        if (editingNotice) {
            db.update(DB_KEYS.NOTICES, editingNotice.id, notice)
            notify('Notice updated successfully', 'success')
            logAction('Update Notice', user.id, { title: notice.title })
        } else {
            db.add(DB_KEYS.NOTICES, notice)
            notify('Notice posted successfully', 'success')
            logAction('Create Notice', user.id, { title: notice.title })
        }

        setShowForm(false)
        setEditingNotice(null)
        setNewNotice({ title: '', content: '', target: 'All', department: '', priority: 'Normal' })
        loadNotices()
    }

    const handleEdit = (notice) => {
        setEditingNotice(notice)
        setNewNotice({
            title: notice.title,
            content: notice.content,
            target: notice.target || 'All',
            department: notice.department || '',
            priority: notice.priority || 'Normal'
        })
        setShowForm(true)
    }

    const handleDelete = (id) => {
        db.delete(DB_KEYS.NOTICES, id)
        logAction('Delete Notice', user.id, { noticeId: id })
        notify('Notice deleted', 'success')
        loadNotices()
    }

    const isTeacher = user?.role === 'teacher' || user?.role === 'admin' || user?.role === 'staff'

    // Filter notices based on user role and department
    const filteredNotices = notices.filter(notice => {
        // Teachers/Admin see all notices
        if (isTeacher) return true

        // Students see only their department's notices or "All" notices
        if (user?.role === 'student') {
            return notice.department === 'All' || notice.department === user.department
        }

        return true
    }).sort((a, b) => {
        if (a.priority === 'Urgent' && b.priority !== 'Urgent') return -1
        if (a.priority !== 'Urgent' && b.priority === 'Urgent') return 1
        return new Date(b.date) - new Date(a.date)
    })

    const canEditDelete = (notice) => {
        return isTeacher && notice.createdBy === user.id
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Notice Board</h2>
                {isTeacher && (
                    <button
                        onClick={() => {
                            setShowForm(!showForm)
                            setEditingNotice(null)
                            setNewNotice({ title: '', content: '', target: 'All', department: '', priority: 'Normal' })
                        }}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Post Notice
                    </button>
                )}
            </div>

            {showForm && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        {editingNotice ? 'Edit Notice' : 'Post New Notice'}
                    </h3>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Title"
                            required
                            value={newNotice.title}
                            onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                            className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                        />
                        <textarea
                            placeholder="Content"
                            required
                            value={newNotice.content}
                            onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                            className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                            rows={4}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <select
                                value={newNotice.department}
                                onChange={(e) => setNewNotice({ ...newNotice, department: e.target.value })}
                                className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                                required
                            >
                                <option value="">Select Department</option>
                                <option value="All">All Departments</option>
                                <option value="Computer Science & Technology">Computer Science & Technology</option>
                                <option value="Mechanical Technology">Mechanical Technology</option>
                                <option value="Electrical Technology">Electrical Technology</option>
                                <option value="Electronics Technology">Electronics Technology</option>
                                <option value="Civil Technology">Civil Technology</option>
                                <option value="Power Technology">Power Technology</option>
                            </select>
                            <select
                                value={newNotice.priority}
                                onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value })}
                                className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                            >
                                <option value="Normal">Priority: Normal</option>
                                <option value="Urgent">Priority: Urgent</option>
                            </select>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false)
                                    setEditingNotice(null)
                                }}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                            >
                                {editingNotice ? 'Update' : 'Post'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {filteredNotices.map((notice) => (
                    <div key={notice.id} className={`bg-white dark:bg-gray-800 shadow rounded-lg p-6 relative ${notice.priority === 'Urgent' ? 'border-l-4 border-red-500' : ''}`}>
                        {canEditDelete(notice) && (
                            <div className="absolute top-4 right-4 flex gap-2">
                                <button
                                    onClick={() => handleEdit(notice)}
                                    className="text-gray-400 hover:text-indigo-500"
                                >
                                    <PencilIcon className="h-5 w-5" />
                                </button>
                                <button
                                    onClick={() => handleDelete(notice.id)}
                                    className="text-gray-400 hover:text-red-500"
                                >
                                    <TrashIcon className="h-5 w-5" />
                                </button>
                            </div>
                        )}
                        <div className="flex items-center mb-2">
                            {notice.priority === 'Urgent' && (
                                <MegaphoneIcon className="h-5 w-5 text-red-500 mr-2" />
                            )}
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">{notice.title}</h3>
                            <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                                {notice.date} • {notice.postedBy}
                            </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{notice.content}</p>
                        {notice.department && (
                            <span className="inline-block mt-2 px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded">
                                {notice.department}
                            </span>
                        )}
                    </div>
                ))}
                {filteredNotices.length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-10">No notices to display.</p>
                )}
            </div>
        </div>
    )
}
