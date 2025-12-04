import { useState, useEffect } from 'react'
import { db, DB_KEYS } from '../services/db'
import { useAuth } from '../context/AuthContext'

export default function AuditLogs() {
    const { user } = useAuth()
    const [logs, setLogs] = useState([])

    useEffect(() => {
        loadLogs()
    }, [])

    const loadLogs = () => {
        const data = db.get(DB_KEYS.LOGS)
        // Sort by timestamp desc
        setLogs(data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
    }

    if (user?.role !== 'admin') {
        return <div className="p-4 text-red-500">Access Denied</div>
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Logs</h2>
            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
                    {logs.map((log, index) => (
                        <li key={index} className="px-4 py-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <div className="flex items-center justify-between">
                                <div className="text-sm font-medium text-indigo-600 dark:text-indigo-400 truncate">
                                    {log.action}
                                </div>
                                <div className="ml-2 flex-shrink-0 flex">
                                    <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        {log.userId}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-2 sm:flex sm:justify-between">
                                <div className="sm:flex">
                                    <p className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                        {JSON.stringify(log.details)}
                                    </p>
                                </div>
                                <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400 sm:mt-0">
                                    <p>
                                        {new Date(log.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                    {logs.length === 0 && (
                        <li className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                            No logs found.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    )
}
