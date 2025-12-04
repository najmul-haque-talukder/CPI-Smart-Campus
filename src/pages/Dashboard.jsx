import { Link } from 'react-router-dom'
import {
    ExclamationTriangleIcon,
    CalendarIcon,
    ClipboardDocumentListIcon,
    ClockIcon,
    ArrowTrendingUpIcon,
    UserGroupIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import { db, DB_KEYS } from '../services/db'
import { useState, useEffect } from 'react'

export default function Dashboard() {
    const { user } = useAuth()
    const [stats, setStats] = useState({
        complaints: 0,
        events: 0,
        notices: 0
    })
    const [recentNotices, setRecentNotices] = useState([])

    useEffect(() => {
        // Load stats
        const complaints = db.get(DB_KEYS.COMPLAINTS)
        const events = db.get(DB_KEYS.EVENTS)
        const notices = db.get(DB_KEYS.NOTICES)

        setStats({
            complaints: complaints.length,
            events: events.length,
            notices: notices.length
        })

        setRecentNotices(notices.slice(0, 3))
    }, [])

    const features = [
        {
            name: 'Complaints',
            description: 'Submit and track campus issues anonymously.',
            href: '/complaints',
            icon: ExclamationTriangleIcon,
            color: 'bg-red-500',
            textColor: 'text-red-500',
            bgColor: 'bg-red-50 dark:bg-red-900/20'
        },
        {
            name: 'Events',
            description: 'Discover and register for upcoming events.',
            href: '/events',
            icon: CalendarIcon,
            color: 'bg-purple-500',
            textColor: 'text-purple-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        },
        {
            name: 'Notices',
            description: 'Stay updated with important announcements.',
            href: '/notices',
            icon: ClipboardDocumentListIcon,
            color: 'bg-blue-500',
            textColor: 'text-blue-500',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
        {
            name: 'Routine',
            description: 'View your weekly class schedule.',
            href: '/routine',
            icon: ClockIcon,
            color: 'bg-green-500',
            textColor: 'text-green-500',
            bgColor: 'bg-green-50 dark:bg-green-900/20'
        },
    ]

    return (
        <div className="space-y-8">
            {/* Campus Banner */}
            <div className="relative overflow-hidden rounded-2xl shadow-xl h-120">
                <img
                    src="/cpi.jpg"
                    alt="CPI Campus"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.parentElement.classList.add('bg-gradient-to-r', 'from-indigo-600', 'to-purple-600')
                    }}
                />
                
            </div>

            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-8 py-12 shadow-xl">
                <div className="relative z-10">
                    <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Welcome back, {user?.name}!
                    </h2>
                    <p className="mt-4 max-w-2xl text-lg text-indigo-100">
                        Here's what's happening on campus today. Check your notifications and upcoming events.
                    </p>
                </div>
                <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white/10 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-64 w-64 rounded-full bg-white/10 blur-3xl"></div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow transition-all hover:shadow-md">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <ExclamationTriangleIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">Total Complaints</dt>
                                    <dd>
                                        <div className="text-lg font-medium text-gray-900 dark:text-white">{stats.complaints}</div>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-5 py-3">
                        <div className="text-sm">
                            <Link to="/complaints" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                                View all
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow transition-all hover:shadow-md">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <CalendarIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">Upcoming Events</dt>
                                    <dd>
                                        <div className="text-lg font-medium text-gray-900 dark:text-white">{stats.events}</div>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-5 py-3">
                        <div className="text-sm">
                            <Link to="/events" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                                View calendar
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow transition-all hover:shadow-md">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <ClipboardDocumentListIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">Active Notices</dt>
                                    <dd>
                                        <div className="text-lg font-medium text-gray-900 dark:text-white">{stats.notices}</div>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-5 py-3">
                        <div className="text-sm">
                            <Link to="/notices" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                                Read notices
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Links */}
            <div>
                <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {features.map((feature) => (
                        <Link
                            key={feature.name}
                            to={feature.href}
                            className="relative group rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm ring-1 ring-gray-900/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:ring-gray-700"
                        >
                            <div className={`inline-flex rounded-lg p-3 ring-4 ring-white dark:ring-gray-800 ${feature.bgColor} ${feature.textColor}`}>
                                <feature.icon className="h-6 w-6" aria-hidden="true" />
                            </div>
                            <h3 className="mt-4 text-base font-semibold leading-7 text-gray-900 dark:text-white">
                                <span className="absolute inset-0" aria-hidden="true" />
                                {feature.name}
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                {feature.description}
                            </p>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Notices */}
            <div className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow">
                <div className="border-b border-gray-200 dark:border-gray-700 px-4 py-5 sm:px-6 flex justify-between items-center">
                    <h3 className="text-base font-semibold leading-6 text-gray-900 dark:text-white">Recent Notices</h3>
                    <Link to="/notices" className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                        View all
                    </Link>
                </div>
                <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
                    {recentNotices.map((notice) => (
                        <li key={notice.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            <div className="flex items-center justify-between">
                                <p className="truncate text-sm font-medium text-indigo-600 dark:text-indigo-400">{notice.title}</p>
                                <div className="ml-2 flex flex-shrink-0">
                                    <p className="inline-flex rounded-full bg-green-100 dark:bg-green-900/30 px-2 text-xs font-semibold leading-5 text-green-800 dark:text-green-300">
                                        {notice.date}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-2 sm:flex sm:justify-between">
                                <div className="sm:flex">
                                    <p className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                        {notice.postedBy}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                    {recentNotices.length === 0 && (
                        <li className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                            No recent notices.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    )
}
