import { createContext, useContext, useState, useEffect } from 'react'
import { db, DB_KEYS } from '../services/db'
import { useAuth } from './AuthContext'
import { useGlobal } from './GlobalContext'

const EventContext = createContext()

export function EventProvider({ children }) {
    const [events, setEvents] = useState([])
    const { user } = useAuth()
    const { notify, logAction } = useGlobal()

    useEffect(() => {
        loadEvents()
    }, [])

    const loadEvents = () => {
        const data = db.get(DB_KEYS.EVENTS)
        setEvents(data)
    }

    const addEvent = (eventData) => {
        const newEvent = db.add(DB_KEYS.EVENTS, { ...eventData, registrations: [] })
        logAction('Create Event', user.id, { eventId: newEvent.id, title: newEvent.title })
        notify('Event created successfully', 'success')
        loadEvents()
    }

    const deleteEvent = (id) => {
        db.delete(DB_KEYS.EVENTS, id)
        logAction('Delete Event', user.id, { eventId: id })
        notify('Event deleted successfully', 'success')
        loadEvents()
    }

    const registerForEvent = (eventId) => {
        if (!user) {
            notify('Please login to register', 'error')
            return false
        }

        const event = events.find(e => e.id === eventId)
        if (!event) return false

        if (event.registrations.some(r => r.userId === user.id)) {
            notify('Already registered', 'info')
            return false
        }

        if (event.registrations.length >= event.seats) {
            // Waitlist logic could go here
            notify('Event is full', 'error')
            return false
        }

        const registration = {
            userId: user.id,
            userName: user.name,
            registeredAt: new Date().toISOString(),
            status: 'Registered' // or 'Waitlisted'
        }

        const updatedRegistrations = [...event.registrations, registration]
        db.update(DB_KEYS.EVENTS, eventId, { registrations: updatedRegistrations })

        logAction('Register Event', user.id, { eventId, title: event.title })
        notify('Registration successful!', 'success')
        loadEvents()
        return true
    }

    return (
        <EventContext.Provider value={{ events, addEvent, deleteEvent, registerForEvent }}>
            {children}
        </EventContext.Provider>
    )
}

export function useEvent() {
    return useContext(EventContext)
}
