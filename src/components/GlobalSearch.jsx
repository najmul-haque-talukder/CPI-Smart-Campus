import { useState, useEffect } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { db, DB_KEYS } from '../services/db'
import { Link } from 'react-router-dom'

export default function GlobalSearch() {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (query.length > 2) {
            const searchResults = []

            // Search Events
            const events = db.get(DB_KEYS.EVENTS)
            events.forEach(e => {
                if (e.title.toLowerCase().includes(query.toLowerCase())) {
                    searchResults.push({ type: 'Event', title: e.title, link: `/events/${e.id}` })
                }
            })

            // Search Notices
            const notices = db.get(DB_KEYS.NOTICES)
            notices.forEach(n => {
                if (n.title.toLowerCase().includes(query.toLowerCase())) {
                    searchResults.push({ type: 'Notice', title: n.title, link: '/notices' })
                }
            })

            // Search Complaints (if public/own?) - Simplified for now

            setResults(searchResults)
            setIsOpen(true)
        } else {
            setResults([])
            setIsOpen(false)
        }
    }, [query])

    return (
        <div className="relative w-full max-w-md">
            <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                    type="text"
                    className="block w-full rounded-md border-0 py-1.5 pl-10 text-gray-900 dark:text-white dark:bg-gray-700 ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                    placeholder="Search events, notices..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                />
            </div>

            {isOpen && results.length > 0 && (
                <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white dark:bg-gray-800 py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {results.map((result, index) => (
                        <li key={index}>
                            <Link
                                to={result.link}
                                className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                                onClick={() => setQuery('')}
                            >
                                <span className="font-medium text-gray-900 dark:text-white">{result.title}</span>
                                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">({result.type})</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
