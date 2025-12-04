import { useState, useEffect } from 'react'
import { db, DB_KEYS } from '../../services/db'
import { useAuth } from '../../context/AuthContext'
import { useGlobal } from '../../context/GlobalContext'
import { PlusIcon, TrashIcon, ArrowDownTrayIcon, PencilIcon } from '@heroicons/react/24/outline'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

// Helper function to convert 24-hour time to 12-hour format
const formatTime12Hour = (time24) => {
    if (!time24) return '-'
    const [hours, minutes] = time24.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
}

export default function RoutineView() {
    const { user } = useAuth()
    const { notify, logAction } = useGlobal()
    const [routines, setRoutines] = useState([])
    const [settings, setSettings] = useState({ departments: [] })
    const [showForm, setShowForm] = useState(false)
    const [editingRoutine, setEditingRoutine] = useState(null)

    const [formData, setFormData] = useState({
        department: '',
        shift: 'Day',
        semester: '1st',
        schedule: {}
    })

    useEffect(() => {
        loadRoutines()
        loadSettings()
        // Initialize empty schedule
        const initialSchedule = {}
        DAYS.forEach(day => {
            initialSchedule[day] = []
        })
        setFormData(prev => ({ ...prev, schedule: initialSchedule }))

        // Listen for DB changes
        const handleDbChange = (e) => {
            if (e.detail.collection === DB_KEYS.ROUTINES) {
                loadRoutines()
            }
        }
        window.addEventListener('cpi-db-change', handleDbChange)
        return () => window.removeEventListener('cpi-db-change', handleDbChange)
    }, [])

    const loadRoutines = () => {
        const data = db.get(DB_KEYS.ROUTINES) || []
        setRoutines(data)
        console.log('Routines loaded:', data.length)
    }

    const loadSettings = () => {
        const data = db.get(DB_KEYS.SETTINGS)
        setSettings(data)
    }

    const isTeacher = user?.role === 'teacher' || user?.role === 'admin' || user?.role === 'staff'

    // Helper for robust string comparison
    const normalize = (str) => {
        let s = String(str || '').trim().toLowerCase()
        // Handle specific department variations
        if (s === 'computer science') return 'computer science & technology'
        if (s === 'electrical') return 'electrical technology'
        if (s === 'electronics') return 'electronics technology'
        if (s === 'civil') return 'civil technology'
        if (s === 'mechanical') return 'mechanical technology'
        if (s === 'power') return 'power technology'
        return s
    }

    // Filter routines for students
    // Filter routines for students
    console.log('RoutineView Render:', { isTeacher, user, routinesCount: routines.length })

    const filteredRoutines = routines.filter(routine => {
        // Teachers/Admin see all routines
        if (isTeacher) return true

        // Students must have profile data
        if (!user?.department || !user?.shift || !user?.semester) {
            console.log('Filter: Missing user profile data', user)
            return false
        }

        const userDept = normalize(user.department)
        const userShift = normalize(user.shift)
        const userSem = normalize(user.semester)

        const routineDept = normalize(routine.department)
        const routineShift = normalize(routine.shift)
        const routineSem = normalize(routine.semester)

        const match = userDept === routineDept && userShift === routineShift && userSem === routineSem

        if (!match) {
            console.log('Filter: Mismatch', {
                user: { dept: userDept, shift: userShift, sem: userSem },
                routine: { dept: routineDept, shift: routineShift, sem: routineSem }
            })
        } else {
            console.log('Filter: Match found!', routine.id)
        }

        return match
    })

    const handleAddClass = (day) => {
        const newSchedule = { ...formData.schedule }
        newSchedule[day] = [...(newSchedule[day] || []), {
            timeStart: '',
            timeEnd: '',
            course: '',
            teacher: '',
            room: ''
        }]
        setFormData({ ...formData, schedule: newSchedule })
    }

    const handleRemoveClass = (day, index) => {
        const newSchedule = { ...formData.schedule }
        newSchedule[day].splice(index, 1)
        setFormData({ ...formData, schedule: newSchedule })
    }

    const handleClassChange = (day, index, field, value) => {
        const newSchedule = { ...formData.schedule }
        newSchedule[day][index][field] = value
        setFormData({ ...formData, schedule: newSchedule })
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        const routineData = {
            ...formData,
            createdBy: user.id,
            createdByName: user.name,
            createdAt: new Date().toISOString()
        }

        if (editingRoutine) {
            db.update(DB_KEYS.ROUTINES, editingRoutine.id, routineData)
            notify('Routine updated successfully', 'success')
            logAction('Update Routine', user.id, { department: formData.department })
        } else {
            db.add(DB_KEYS.ROUTINES, routineData)
            notify('Routine published successfully', 'success')
            logAction('Create Routine', user.id, { department: formData.department })
        }

        setShowForm(false)
        setEditingRoutine(null)
        resetForm()
        loadRoutines()
    }

    const resetForm = () => {
        const initialSchedule = {}
        DAYS.forEach(day => {
            initialSchedule[day] = []
        })
        setFormData({
            department: '',
            shift: 'Day',
            semester: '1st',
            schedule: initialSchedule
        })
    }

    const handleEdit = (routine) => {
        setEditingRoutine(routine)
        setFormData({
            department: routine.department,
            shift: routine.shift,
            semester: routine.semester,
            schedule: routine.schedule
        })
        setShowForm(true)
    }

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this routine?')) {
            db.delete(DB_KEYS.ROUTINES, id)
            notify('Routine deleted', 'success')
            logAction('Delete Routine', user.id, { routineId: id })
            loadRoutines()
        }
    }

    const canEditDelete = (routine) => {
        return isTeacher && routine.createdBy === user.id
    }

    const downloadPDF = (routine) => {
        try {
            const doc = new jsPDF()

            // Header with logo
            doc.setFillColor(79, 70, 229)
            doc.rect(0, 0, 210, 35, 'F')

            doc.setTextColor(255, 255, 255)
            doc.setFontSize(20)
            doc.text('Cumilla Polytechnic Institute', 105, 15, { align: 'center' })
            doc.setFontSize(14)
            doc.text('Class Routine', 105, 25, { align: 'center' })

            // Routine Info
            doc.setTextColor(0, 0, 0)
            doc.setFontSize(11)
            doc.text(`Department: ${routine.department || 'N/A'}`, 15, 45)
            doc.text(`Shift: ${routine.shift || 'N/A'}`, 15, 52)
            doc.text(`Semester: ${routine.semester || 'N/A'}`, 15, 59)

            // Table
            const tableData = []
            const schedule = routine.schedule || {}

            DAYS.forEach(day => {
                const classes = schedule[day] || []
                if (classes.length === 0) {
                    tableData.push([day, '-', '-', '-', '-'])
                } else {
                    classes.forEach((cls, idx) => {
                        tableData.push([
                            idx === 0 ? day : '',
                            `${formatTime12Hour(cls.timeStart)} - ${formatTime12Hour(cls.timeEnd)}`,
                            cls.course || '-',
                            cls.teacher || '-',
                            cls.room || '-'
                        ])
                    })
                }
            })

            autoTable(doc, {
                startY: 65,
                head: [['Day', 'Time', 'Course/Subject', 'Teacher', 'Room']],
                body: tableData,
                theme: 'grid',
                headStyles: {
                    fillColor: [79, 70, 229],
                    textColor: 255,
                    fontSize: 10,
                    fontStyle: 'bold'
                },
                styles: {
                    fontSize: 9,
                    cellPadding: 3
                },
                columnStyles: {
                    0: { fontStyle: 'bold', fillColor: [245, 245, 245] }
                }
            })

            // Footer
            const pageCount = doc.internal.getNumberOfPages()
            doc.setFontSize(9)
            doc.setTextColor(100)
            doc.text(`Generated: ${new Date().toLocaleDateString()}`, 105, doc.internal.pageSize.height - 10, { align: 'center' })

            doc.save(`Routine_${routine.department || 'Dept'}_${routine.shift || 'Shift'}_${routine.semester || 'Sem'}.pdf`)
            notify('Routine downloaded successfully', 'success')
        } catch (error) {
            console.error('PDF Download Error:', error)
            notify('Failed to download routine PDF', 'error')
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Class Routine</h2>
                <div className="flex gap-2">
                    <button
                        onClick={loadRoutines}
                        className="flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        title="Refresh Routines"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                        </svg>
                    </button>
                    {isTeacher && (
                        <button
                            onClick={() => {
                                setShowForm(!showForm)
                                setEditingRoutine(null)
                                resetForm()
                            }}
                            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                        >
                            <PlusIcon className="h-5 w-5 mr-2" />
                            Create Routine
                        </button>
                    )}
                </div>
            </div>

            {/* Routine Form */}
            {showForm && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        {editingRoutine ? 'Edit Routine' : 'Create New Routine'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Info */}
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
                                <select
                                    required
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                                >
                                    <option value="">Select Department</option>
                                    <option value="Computer Science & Technology">Computer Science & Technology</option>
                                    <option value="Mechanical Technology">Mechanical Technology</option>
                                    <option value="Electrical Technology">Electrical Technology</option>
                                    <option value="Electronics Technology">Electronics Technology</option>
                                    <option value="Civil Technology">Civil Technology</option>
                                    <option value="Power Technology">Power Technology</option>

                                    {settings.departments?.map(dept => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Shift</label>
                                <select
                                    required
                                    value={formData.shift}
                                    onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                                >
                                    <option value="Morning">Morning</option>
                                    <option value="Day">Day</option>
                                    <option value="Evening">Evening</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Semester</label>
                                <select
                                    required
                                    value={formData.semester}
                                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 border"
                                >
                                    {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(sem => (
                                        <option key={sem} value={sem}>{sem} Semester</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Schedule Builder */}
                        <div className="space-y-4">
                            <h4 className="font-medium text-gray-900 dark:text-white">Weekly Schedule</h4>
                            {DAYS.map(day => (
                                <div key={day} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <h5 className="font-medium text-gray-900 dark:text-white">{day}</h5>
                                        <button
                                            type="button"
                                            onClick={() => handleAddClass(day)}
                                            className="text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                                        >
                                            + Add Class
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {(formData.schedule[day] || []).map((cls, idx) => (
                                            <div key={idx} className="grid grid-cols-6 gap-2 items-center bg-gray-50 dark:bg-gray-700 p-2 rounded">
                                                <input
                                                    type="time"
                                                    placeholder="Start"
                                                    value={cls.timeStart}
                                                    onChange={(e) => handleClassChange(day, idx, 'timeStart', e.target.value)}
                                                    className="text-sm border rounded p-1 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                                                />
                                                <input
                                                    type="time"
                                                    placeholder="End"
                                                    value={cls.timeEnd}
                                                    onChange={(e) => handleClassChange(day, idx, 'timeEnd', e.target.value)}
                                                    className="text-sm border rounded p-1 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Course/Subject"
                                                    value={cls.course}
                                                    onChange={(e) => handleClassChange(day, idx, 'course', e.target.value)}
                                                    className="col-span-2 text-sm border rounded p-1 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Teacher (optional)"
                                                    value={cls.teacher}
                                                    onChange={(e) => handleClassChange(day, idx, 'teacher', e.target.value)}
                                                    className="text-sm border rounded p-1 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                                                />
                                                <div className="flex gap-1">
                                                    <input
                                                        type="text"
                                                        placeholder="Room"
                                                        value={cls.room}
                                                        onChange={(e) => handleClassChange(day, idx, 'room', e.target.value)}
                                                        className="flex-1 text-sm border rounded p-1 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveClass(day, idx)}
                                                        className="text-red-500 hover:text-red-700"
                                                    >
                                                        <TrashIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        {(!formData.schedule[day] || formData.schedule[day].length === 0) && (
                                            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">No classes scheduled</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false)
                                    setEditingRoutine(null)
                                    resetForm()
                                }}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                            >
                                {editingRoutine ? 'Update Routine' : 'Publish Routine'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Routine List */}
            <div className="space-y-4">
                {filteredRoutines.map(routine => (
                    <div key={routine.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                    {routine.department} - {routine.shift} Shift - {routine.semester}
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Created by {routine.createdByName} on {new Date(routine.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => downloadPDF(routine)}
                                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-200 shadow-sm hover:shadow-md"
                                >
                                    <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                    Download PDF
                                </button>
                                {canEditDelete(routine) && (
                                    <>
                                        <button
                                            onClick={() => handleEdit(routine)}
                                            className="text-gray-600 hover:text-gray-700 dark:text-gray-400"
                                        >
                                            <PencilIcon className="h-5 w-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(routine.id)}
                                            className="text-red-600 hover:text-red-700 dark:text-red-400"
                                        >
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Schedule Display */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-900">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Day</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Time</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Course</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Teacher</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Room</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {DAYS.map(day => {
                                        const classes = routine.schedule[day] || []
                                        if (classes.length === 0) {
                                            return (
                                                <tr key={day}>
                                                    <td className="px-4 py-2 font-medium text-gray-900 dark:text-white">{day}</td>
                                                    <td colSpan="4" className="px-4 py-2 text-gray-500 dark:text-gray-400 text-center">No classes</td>
                                                </tr>
                                            )
                                        }
                                        return classes.map((cls, idx) => (
                                            <tr key={`${day}-${idx}`}>
                                                {idx === 0 && (
                                                    <td rowSpan={classes.length} className="px-4 py-2 font-medium text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-900">
                                                        {day}
                                                    </td>
                                                )}
                                                <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">
                                                    {formatTime12Hour(cls.timeStart)} - {formatTime12Hour(cls.timeEnd)}
                                                </td>
                                                <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">{cls.course}</td>
                                                <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">{cls.teacher || '-'}</td>
                                                <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">{cls.room || '-'}</td>
                                            </tr>
                                        ))
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
                {filteredRoutines.length === 0 && (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-10">
                        <p className="mb-2">{isTeacher ? 'No routines created yet. Click "Create Routine" to get started.' : 'No routine available for your specific profile.'}</p>
                        {!isTeacher && user && (
                            <p className="text-sm">
                                Your Profile: {user.department} | {user.shift} | {user.semester}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
