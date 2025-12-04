import { createContext, useContext, useState, useEffect } from 'react'
import initialComplaints from '../data/complaints.json'

const ComplaintContext = createContext()

export function ComplaintProvider({ children }) {
    const [complaints, setComplaints] = useState([])

    useEffect(() => {
        // Load initial data
        setComplaints(initialComplaints)
    }, [])

    const addComplaint = (complaint) => {
        const newComplaint = {
            ...complaint,
            id: complaints.length + 1,
            status: 'Pending',
            date: new Date().toISOString().split('T')[0]
        }
        setComplaints([newComplaint, ...complaints])
    }

    const updateStatus = (id, status) => {
        setComplaints(complaints.map(c =>
            c.id === id ? { ...c, status } : c
        ))
    }

    return (
        <ComplaintContext.Provider value={{ complaints, addComplaint, updateStatus }}>
            {children}
        </ComplaintContext.Provider>
    )
}

export function useComplaints() {
    return useContext(ComplaintContext)
}
