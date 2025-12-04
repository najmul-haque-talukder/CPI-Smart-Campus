const DB_KEYS = {
    USERS: 'cpi_users',
    COMPLAINTS: 'cpi_complaints',
    EVENTS: 'cpi_events',
    NOTICES: 'cpi_notices',
    ROUTINE: 'cpi_routine',
    ROUTINES: 'cpi_routines',
    LOGS: 'cpi_logs',
    NOTIFICATIONS: 'cpi_notifications',
    SETTINGS: 'cpi_settings',
}

// Seed data
const SEED_DATA = {
    [DB_KEYS.USERS]: [
        { id: 'admin1', name: 'Admin User', role: 'admin', email: 'admin@cpi.edu', password: btoa('admin123'), photo: null, department: 'All', shift: 'Day' },
        { id: 'staff1', name: 'Staff User', role: 'staff', email: 'staff@cpi.edu', password: btoa('staff123'), photo: null, department: 'All', shift: 'Day' },
        { id: 'teacher1', name: 'Teacher User', role: 'teacher', email: 'teacher@cpi.edu', password: btoa('teacher123'), photo: null, department: 'Computer Science & Technology', shift: 'Day' },
        { id: 'student1', name: 'Student User', role: 'student', email: 'student@cpi.edu', password: btoa('student123'), photo: null, department: 'Computer Science & Technology', semester: '5th', shift: 'Day', studentNumber: 'STU-2025-001' },
    ],
    [DB_KEYS.COMPLAINTS]: [],
    [DB_KEYS.EVENTS]: [],
    [DB_KEYS.NOTICES]: [],
    [DB_KEYS.ROUTINE]: { updatedOn: new Date().toISOString().split('T')[0], schedule: [], department: 'All' },
    [DB_KEYS.ROUTINES]: [],
    [DB_KEYS.LOGS]: [],
    [DB_KEYS.NOTIFICATIONS]: [],
    [DB_KEYS.SETTINGS]: {
        collegeName: 'CPI Polytechnic',
        session: '2025-26',
        departments: [
            'Computer Science & Technology',
            'Electrical Technology',
            'Electronics Technology',
            'Civil Technology',
            'Mechanical Technology',
            'Power Technology'
        ]
    },
}

const db = {
    init: () => {
        Object.keys(SEED_DATA).forEach(key => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify(SEED_DATA[key]))
            }
        })
    },

    get: (collection) => {
        const data = localStorage.getItem(collection)
        return data ? JSON.parse(data) : []
    },

    set: (collection, data) => {
        localStorage.setItem(collection, JSON.stringify(data))
    },

    add: (collection, item) => {
        const items = db.get(collection)
        const newItem = { ...item, id: Date.now().toString(), createdAt: new Date().toISOString() }
        items.unshift(newItem)
        db.set(collection, items)
        window.dispatchEvent(new CustomEvent('cpi-db-change', { detail: { collection } }))
        return newItem
    },

    update: (collection, id, updates) => {
        const items = db.get(collection)
        const index = items.findIndex(i => i.id === id)
        if (index !== -1) {
            items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() }
            db.set(collection, items)
            window.dispatchEvent(new CustomEvent('cpi-db-change', { detail: { collection } }))
            return items[index]
        }
        return null
    },

    delete: (collection, id) => {
        const items = db.get(collection)
        const filtered = items.filter(i => i.id !== id)
        db.set(collection, filtered)
        window.dispatchEvent(new CustomEvent('cpi-db-change', { detail: { collection } }))
    },

    // Specific helpers
    findUser: (email, password) => {
        const users = db.get(DB_KEYS.USERS)
        return users.find(u => u.email === email && u.password === btoa(password))
    },

    log: (action, userId, details = {}) => {
        db.add(DB_KEYS.LOGS, { action, userId, details, timestamp: new Date().toISOString() })
    },

    // Notification helpers
    addNotification: (userId, type, message, relatedId = null) => {
        return db.add(DB_KEYS.NOTIFICATIONS, {
            userId,
            type,
            message,
            relatedId,
            read: false,
            timestamp: new Date().toISOString()
        })
    },

    getNotifications: (userId) => {
        const notifications = db.get(DB_KEYS.NOTIFICATIONS)
        return notifications.filter(n => n.userId === userId).sort((a, b) =>
            new Date(b.timestamp) - new Date(a.timestamp)
        )
    },

    markNotificationRead: (notificationId) => {
        db.update(DB_KEYS.NOTIFICATIONS, notificationId, { read: true })
    }
}

export { db, DB_KEYS }
