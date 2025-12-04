import { Fragment, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import {
    Bars3Icon,
    XMarkIcon,
    HomeIcon,
    ExclamationTriangleIcon,
    CalendarIcon,
    ClipboardDocumentListIcon,
    ClockIcon,
    ArrowRightOnRectangleIcon,
    SunIcon,
    MoonIcon,
    UserCircleIcon,
    ChartBarIcon
} from '@heroicons/react/24/outline'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useGlobal } from '../context/GlobalContext'
import GlobalSearch from './GlobalSearch'

export default function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { user, logout } = useAuth()
    const { theme, toggleTheme } = useGlobal()
    const location = useLocation()

    const navigation = [
        { name: 'Dashboard', href: '/', icon: HomeIcon, roles: ['all'] },
        { name: 'Submit Complaint', href: '/complaints', icon: ExclamationTriangleIcon, roles: ['student'] },
        { name: 'My Complaints', href: '/my-complaints', icon: ExclamationTriangleIcon, roles: ['student'] },
        { name: 'All Complaints', href: '/complaints/teacher', icon: ExclamationTriangleIcon, roles: ['teacher', 'admin', 'staff'] },
        { name: 'Events', href: '/events', icon: CalendarIcon, roles: ['all'] },
        { name: 'Notices', href: '/notices', icon: ClipboardDocumentListIcon, roles: ['all'] },
        { name: 'Routine', href: '/routine', icon: ClockIcon, roles: ['all'] },
        { name: 'Profile', href: '/profile', icon: UserCircleIcon, roles: ['student'] },
        { name: 'Audit Logs', href: '/logs', icon: ChartBarIcon, roles: ['admin'] },
    ]

    const filteredNavigation = navigation.filter(item =>
        item.roles.includes('all') || (user && item.roles.includes(user.role))
    )

    return (
        <>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-sans">
                <Transition.Root show={sidebarOpen} as={Fragment}>
                    <Dialog as="div" className="relative z-50 lg:hidden" onClose={setSidebarOpen}>
                        <Transition.Child
                            as={Fragment}
                            enter="transition-opacity ease-linear duration-300"
                            enterFrom="opacity-0"
                            enterTo="opacity-100"
                            leave="transition-opacity ease-linear duration-300"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                        >
                            <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm" />
                        </Transition.Child>

                        <div className="fixed inset-0 flex">
                            <Transition.Child
                                as={Fragment}
                                enter="transition ease-in-out duration-300 transform"
                                enterFrom="-translate-x-full"
                                enterTo="translate-x-0"
                                leave="transition ease-in-out duration-300 transform"
                                leaveFrom="translate-x-0"
                                leaveTo="-translate-x-full"
                            >
                                <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                                    <Transition.Child
                                        as={Fragment}
                                        enter="ease-in-out duration-300"
                                        enterFrom="opacity-0"
                                        enterTo="opacity-100"
                                        leave="ease-in-out duration-300"
                                        leaveFrom="opacity-100"
                                        leaveTo="opacity-0"
                                    >
                                        <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                                            <button type="button" className="-m-2.5 p-2.5" onClick={() => setSidebarOpen(false)}>
                                                <span className="sr-only">Close sidebar</span>
                                                <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </Transition.Child>
                                    {/* Sidebar component for mobile */}
                                    <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white dark:bg-gray-800 px-6 pb-4">
                                        <div className="flex h-16 gap-3 shrink-0 items-center">
                                            <img src="/logo1.png" className='w-10' />
                                            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">CPI Smart Campus</h1>
                                        </div>
                                        <nav className="flex flex-1 flex-col">
                                            <ul role="list" className="flex flex-1 flex-col gap-y-7">
                                                <li>
                                                    <ul role="list" className="-mx-2 space-y-1">
                                                        {filteredNavigation.map((item) => (
                                                            <li key={item.name}>
                                                                <NavLink
                                                                    to={item.href}
                                                                    className={({ isActive }) =>
                                                                        clsx(
                                                                            isActive
                                                                                ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
                                                                                : 'text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-700',
                                                                            'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-all duration-200'
                                                                        )
                                                                    }
                                                                >
                                                                    <item.icon
                                                                        className={clsx(
                                                                            'h-6 w-6 shrink-0',
                                                                            'text-gray-400 dark:text-gray-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200'
                                                                        )}
                                                                        aria-hidden="true"
                                                                    />
                                                                    {item.name}
                                                                </NavLink>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </li>
                                            </ul>
                                        </nav>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root>

                {/* Static sidebar for desktop */}
                <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
                    <div className="flex grow flex-col gap-y-5 overflow-y-auto glass-sidebar px-6 pb-4 transition-colors duration-300">
                        <div className="flex h-16 gap-3 shrink-0 items-center">
                            <img src="/logo1.png" className='w-10' />
                            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">CPI Smart Campus</h1>
                        </div>
                        <nav className="flex flex-1 flex-col">
                            <ul role="list" className="flex flex-1 flex-col gap-y-7">
                                <li>
                                    <ul role="list" className="-mx-2 space-y-1">
                                        {filteredNavigation.map((item) => (
                                            <li key={item.name}>
                                                <NavLink
                                                    to={item.href}
                                                    className={({ isActive }) =>
                                                        clsx(
                                                            isActive
                                                                ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                                                : 'text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-700',
                                                            'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-all duration-200'
                                                        )
                                                    }
                                                >
                                                    <item.icon
                                                        className={clsx(
                                                            'h-6 w-6 shrink-0',
                                                            'text-gray-400 dark:text-gray-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200'
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    {item.name}
                                                </NavLink>
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                                <li className="mt-auto">
                                    <button
                                        onClick={logout}
                                        className="group -mx-2 flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 w-full transition-all duration-200"
                                    >
                                        <ArrowRightOnRectangleIcon
                                            className="h-6 w-6 shrink-0 text-gray-400 dark:text-gray-500 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors duration-200"
                                            aria-hidden="true"
                                        />
                                        Log out
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                </div>

                <div className="lg:pl-72">
                    <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 glass px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8 transition-colors duration-300">
                        <button
                            type="button"
                            className="-m-2.5 p-2.5 text-gray-700 dark:text-gray-300 lg:hidden"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <span className="sr-only">Open sidebar</span>
                            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                        </button>

                        <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                            <div className="flex flex-1 items-center gap-x-4 lg:gap-x-6">
                                <GlobalSearch />
                            </div>
                            <div className="flex items-center justify-end gap-x-4 lg:gap-x-6">
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400 transition-colors duration-200"
                                >
                                    {theme === 'light' ? (
                                        <MoonIcon className="h-6 w-6" aria-hidden="true" />
                                    ) : (
                                        <SunIcon className="h-6 w-6" aria-hidden="true" />
                                    )}
                                </button>

                                <div className="flex items-center gap-x-4 lg:gap-x-6">
                                    <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200 dark:lg:bg-gray-700" aria-hidden="true" />
                                    <div className="flex items-center gap-x-3">
                                        {user?.photo ? (
                                            <img className="h-8 w-8 rounded-full bg-gray-50 ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-gray-900" src={user.photo} alt="" />
                                        ) : (
                                            <UserCircleIcon className="h-8 w-8 text-gray-400" aria-hidden="true" />
                                        )}
                                        <span className="hidden lg:flex lg:items-center">
                                            <span className="text-sm font-semibold leading-6 text-gray-900 dark:text-white" aria-hidden="true">
                                                {user?.name}
                                            </span>
                                            <span className="ml-2 text-xs text-indigo-600 dark:text-indigo-400 py-0.5 px-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-full uppercase font-bold tracking-wide">
                                                {user?.role}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <main className="py-10">
                        <div className="px-4 sm:px-6 lg:px-8">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={location.pathname}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <Outlet />
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </main>
                </div>
            </div>
        </>
    )
}
