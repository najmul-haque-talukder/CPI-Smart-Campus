import { createContext, useContext, useState, useEffect } from 'react'
import { db, DB_KEYS } from '../services/db'
import { useGlobal } from './GlobalContext'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const { notify, logAction, loadNotifications } = useGlobal()

    useEffect(() => {
        const storedUser = localStorage.getItem('cpi_session')
        if (storedUser) {
            const userData = JSON.parse(storedUser)
            setUser(userData)
            loadNotifications(userData.id)
        }
        setLoading(false)
    }, [])

    const login = (email, password) => {
        const foundUser = db.findUser(email, password)
        if (foundUser) {
            // Create session
            const sessionUser = { ...foundUser }
            delete sessionUser.password // Don't store password in session
            setUser(sessionUser)
            localStorage.setItem('cpi_session', JSON.stringify(sessionUser))

            notify(`Welcome back, ${sessionUser.name}!`, 'success')
            logAction('Login', sessionUser.id, { role: sessionUser.role })
            loadNotifications(sessionUser.id)
            return true
        }
        notify('Invalid credentials', 'error')
        return false
    }

    const register = (userData) => {
        const users = db.get(DB_KEYS.USERS)
        if (users.some(u => u.email === userData.email)) {
            notify('Email already exists', 'error')
            return false
        }

        const newUser = {
            ...userData,
            role: 'student', // Default role
            password: btoa(userData.password), // Simple encoding
            photo: null
        }

        const createdUser = db.add(DB_KEYS.USERS, newUser)

        // Auto login
        const sessionUser = { ...createdUser }
        delete sessionUser.password
        setUser(sessionUser)
        localStorage.setItem('cpi_session', JSON.stringify(sessionUser))

        notify('Account created successfully!', 'success')
        logAction('Register', createdUser.id, { role: 'student' })
        return true
    }

    const logout = () => {
        if (user) {
            logAction('Logout', user.id)
        }
        setUser(null)
        localStorage.removeItem('cpi_session')
        notify('Logged out successfully')
    }

    const updateProfile = (updates) => {
        if (!user) return

        const updatedUser = db.update(DB_KEYS.USERS, user.id, updates)
        if (updatedUser) {
            const sessionUser = { ...updatedUser }
            delete sessionUser.password
            setUser(sessionUser)
            localStorage.setItem('cpi_session', JSON.stringify(sessionUser))
            notify('Profile updated successfully', 'success')
            logAction('Update Profile', user.id, updates)
        }
    }

    const resetPassword = (email, otp, newPassword) => {
        // Dummy OTP check
        if (otp !== '123456') {
            notify('Invalid OTP', 'error')
            return false
        }

        const users = db.get(DB_KEYS.USERS)
        const userIndex = users.findIndex(u => u.email === email)

        if (userIndex !== -1) {
            db.update(DB_KEYS.USERS, users[userIndex].id, { password: btoa(newPassword) })
            notify('Password reset successful. Please login.', 'success')
            return true
        }

        notify('User not found', 'error')
        return false
    }

    return (
        <AuthContext.Provider value={{ user, login, logout, register, loading, updateProfile, resetPassword }}>
            {!loading && children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
