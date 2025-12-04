import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useGlobal } from '../context/GlobalContext'
import { db, DB_KEYS } from '../services/db'
import { PencilIcon, ArrowDownTrayIcon, CameraIcon } from '@heroicons/react/24/outline'
import jsPDF from 'jspdf'

export default function Profile() {
    const { user } = useAuth()
    const { notify, logAction } = useGlobal()
    const [isEditing, setIsEditing] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        department: '',
        shift: '',
        semester: '',
        rollNumber: '',
        registrationNumber: '',
        phone: '',
        photo: null
    })

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                department: user.department || '',
                shift: user.shift || '',
                semester: user.semester || '',
                rollNumber: user.rollNumber || '',
                registrationNumber: user.registrationNumber || '',
                phone: user.phone || '',
                photo: user.photo || null
            })
        }
    }, [user])

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                notify('Image size should be less than 2MB', 'error')
                return
            }

            const reader = new FileReader()
            reader.onloadend = () => {
                setFormData({ ...formData, photo: reader.result })
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSave = () => {
        const updateData = {
            name: formData.name,
            email: formData.email,
            department: formData.department,
            shift: formData.shift,
            semester: formData.semester,
            rollNumber: formData.rollNumber,
            registrationNumber: formData.registrationNumber,
            phone: formData.phone,
            photo: formData.photo
        }

        console.log('Saving profile:', updateData)
        db.update(DB_KEYS.USERS, user.id, updateData)

        const updatedUser = { ...user, ...updateData }
        delete updatedUser.password
        localStorage.setItem('cpi_session', JSON.stringify(updatedUser))

        notify('Profile updated successfully!', 'success')
        logAction('Update Profile', user.id, { fields: Object.keys(updateData) })
        setIsEditing(false)

        setTimeout(() => window.location.reload(), 1000)
    }

    const downloadIDCard = () => {
        const doc = new jsPDF()

        // Background
        doc.setFillColor(79, 70, 229)
        doc.rect(0, 0, 210, 40, 'F')

        // Logo
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(24)
        doc.text('Cumilla Polytechnic Institute', 105, 20, { align: 'center' })
        doc.setFontSize(12)
        doc.text('Student Identification Card', 105, 30, { align: 'center' })

        // Photo
        if (formData.photo) {
            try {
                doc.addImage(formData.photo, 'JPEG', 20, 57, 40, 40)
            } catch (err) {
                console.error('Error adding photo:', err)
            }
        } else {
            doc.setFillColor(200, 200, 200)
            doc.rect(15, 50, 40, 50, 'F')
            doc.setTextColor(100, 100, 100)
            doc.setFontSize(10)
            doc.text('No Photo', 35, 75, { align: 'center' })
        }

        // Student Info
        doc.setTextColor(0, 0, 0)
        doc.setFontSize(16)
        doc.text(formData.name, 65, 60)

        doc.setFontSize(11)
        doc.text(`Roll: ${formData.rollNumber || 'N/A'}`, 65, 70)
        doc.text(`Registration: ${formData.registrationNumber || 'N/A'}`, 65, 78)
        doc.text(`Department: ${formData.department}`, 65, 86)
        doc.text(`Shift: ${formData.shift}`, 65, 94)
        doc.text(`Semester: ${formData.semester}`, 65, 102)
        doc.text(`Phone: ${formData.phone || 'N/A'}`, 65, 110)

        // Border
        doc.setDrawColor(79, 70, 229)
        doc.setLineWidth(1)
        doc.rect(10, 45, 190, 75)

        // Footer
        doc.setFontSize(9)
        doc.setTextColor(100, 100, 100)
        doc.text('This is an official student ID card. Please carry it at all times.', 105, 130, { align: 'center' })
        doc.text(`Issued: ${new Date().toLocaleDateString()}`, 105, 137, { align: 'center' })

        doc.save(`${formData.rollNumber || user.id}_ID_Card.pdf`)
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* ID Card Display */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
                {/* Header */}
                <div className="bg-gray-100 px-8 py-6 text-center">
                    <img src="/logo1.png" alt="CPI Logo" className="h-16 w-16 mx-auto mb-3" />
                    <h1 className="text-2xl font-bold text-black">Cumilla Polytechnic Institute</h1>
                    <p className="text-black text-sm">Student Identification Card</p>
                </div>

                {/* Card Body */}
                <div className="p-8">
                    <div className="flex flex-col md:flex-row gap-8">
                        {/* Photo Section */}
                        <div className="flex flex-col items-center">
                            <div className="relative">
                                {formData.photo ? (
                                    <img
                                        src={formData.photo}
                                        alt="Profile"
                                        className="w-40 h-48 object-cover rounded-lg border-4 border-indigo-500 shadow-lg"
                                    />
                                ) : (
                                    <div className="w-40 h-48 bg-gray-200 dark:bg-gray-700 rounded-lg border-4 border-gray-300 dark:border-gray-600 flex items-center justify-center">
                                        <CameraIcon className="h-12 w-12 text-gray-400" />
                                    </div>
                                )}
                                {isEditing && (
                                    <label className="absolute bottom-2 right-2 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 shadow-lg">
                                        <CameraIcon className="h-5 w-5" />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handlePhotoUpload}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                            </div>
                        </div>

                        {/* Info Section */}
                        <div className="flex-1 space-y-4">
                            {isEditing ? (
                                <>
                                    <input
                                        id="profile-name"
                                        name="name"
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="text-2xl font-bold w-full border-b-2 border-indigo-500 focus:outline-none bg-transparent dark:text-white"
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm text-gray-500 dark:text-gray-400">Email</label>
                                            <input
                                                id="profile-email"
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 dark:text-gray-400">Roll Number</label>
                                            <input
                                                id="profile-roll"
                                                name="rollNumber"
                                                type="text"
                                                value={formData.rollNumber}
                                                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 dark:text-gray-400">Registration Number</label>
                                            <input
                                                id="profile-registration"
                                                name="registrationNumber"
                                                type="text"
                                                value={formData.registrationNumber}
                                                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 dark:text-gray-400">Phone Number</label>
                                            <input
                                                id="profile-phone"
                                                name="phone"
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                                                placeholder="+880 1XXX-XXXXXX"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 dark:text-gray-400">Department</label>
                                            <select
                                                id="profile-department"
                                                name="department"
                                                value={formData.department}
                                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                                            >
                                                <option value="Computer Science & Technology">Computer Science & Technology</option>
                                                <option value="Electrical Technology">Electrical Technology</option>
                                                <option value="Electronics Technology">Electronics Technology</option>
                                                <option value="Civil Technology">Civil Technology</option>
                                                <option value="Mechanical Technology">Mechanical Technology</option>
                                                <option value="Power Technology">Power Technology</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 dark:text-gray-400">Shift</label>
                                            <select
                                                id="profile-shift"
                                                name="shift"
                                                value={formData.shift}
                                                onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                                            >
                                                <option value="Morning">Morning</option>
                                                <option value="Day">Day</option>
                                                <option value="Evening">Evening</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 dark:text-gray-400">Semester</label>
                                            <select
                                                id="profile-semester"
                                                name="semester"
                                                value={formData.semester}
                                                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                                            >
                                                <option value="1st">1st</option>
                                                <option value="2nd">2nd</option>
                                                <option value="3rd">3rd</option>
                                                <option value="4th">4th</option>
                                                <option value="5th">5th</option>
                                                <option value="6th">6th</option>
                                                <option value="7th">7th</option>
                                                <option value="8th">8th</option>
                                            </select>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{formData.name}</h2>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Roll Number</p>
                                            <p className="font-semibold text-gray-900 dark:text-white">{formData.rollNumber || 'Not set'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Registration Number</p>
                                            <p className="font-semibold text-gray-900 dark:text-white">{formData.registrationNumber || 'Not set'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Email</p>
                                            <p className="font-semibold text-gray-900 dark:text-white">{formData.email}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Phone</p>
                                            <p className="font-semibold text-gray-900 dark:text-white">{formData.phone || 'Not set'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Department</p>
                                            <p className="font-semibold text-gray-900 dark:text-white">{formData.department}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Shift</p>
                                            <p className="font-semibold text-gray-900 dark:text-white">{formData.shift}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Semester</p>
                                            <p className="font-semibold text-gray-900 dark:text-white">{formData.semester}</p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex gap-4 justify-end border-t border-gray-200 dark:border-gray-700 pt-6">
                        {isEditing ? (
                            <>
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                >
                                    Save Changes
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                                >
                                    <PencilIcon className="h-5 w-5 mr-2" />
                                    Edit Profile
                                </button>
                                <button
                                    onClick={downloadIDCard}
                                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                >
                                    <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                    Download ID Card PDF
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
