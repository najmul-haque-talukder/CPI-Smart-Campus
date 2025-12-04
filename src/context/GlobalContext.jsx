import { createContext, useContext, useState, useEffect } from 'react'
import { db, DB_KEYS } from '../services/db'

const GlobalContext = createContext()

export function GlobalProvider({ children }) {
    const [toasts, setToasts] = useState([])
    const [notifications, setNotifications] = useState([])
    const [language, setLanguage] = useState('en')
    const [theme, setTheme] = useState('light')

    useEffect(() => {
        db.init()
        const savedTheme = localStorage.getItem('theme') || 'light'
        setTheme(savedTheme)
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark')
        }
    }, [])

    const notify = (message, type = 'info') => {
        const id = Date.now()
        setToasts(prev => [...prev, { id, message, type }])
        setTimeout(() => {
            setToasts(prev => prev.filter(n => n.id !== id))
        }, 5000)
    }

    const logAction = (action, userId, details) => {
        db.log(action, userId, details)
    }

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'bn' : 'en')
    }

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(newTheme)
        localStorage.setItem('theme', newTheme)
        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }

    // Notification management
    const loadNotifications = (userId) => {
        if (userId) {
            const userNotifications = db.getNotifications(userId)
            setNotifications(userNotifications)
        }
    }

    const addNotification = (userId, type, message, relatedId = null) => {
        db.addNotification(userId, type, message, relatedId)
        loadNotifications(userId)
    }

    const markAsRead = (notificationId, userId) => {
        db.markNotificationRead(notificationId)
        loadNotifications(userId)
    }

    const unreadCount = notifications.filter(n => !n.read).length

    return (
        <GlobalContext.Provider value={{
            notifications,
            notify,
            logAction,
            language,
            toggleLanguage,
            theme,
            toggleTheme,
            loadNotifications,
            addNotification,
            markAsRead,
            unreadCount
        }}>
            {children}
            {/* Global Toast Container */}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
                {toasts.map(n => (
                    <div key={n.id} className={`px-4 py-2 rounded shadow-lg text-white ${n.type === 'error' ? 'bg-red-500' :
                        n.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                        {n.message}
                    </div>
                ))}
            </div>
        </GlobalContext.Provider>
    )
}

export function useGlobal() {
    return useContext(GlobalContext)
}
