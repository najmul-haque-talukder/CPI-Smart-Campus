import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, DB_KEYS } from '../../services/db'
import { useAuth } from '../../context/AuthContext'
import { useGlobal } from '../../context/GlobalContext'
import FileUpload from '../../components/ui/FileUpload'
import { Switch } from '@headlessui/react'

const categories = ['Lab Issue', 'Class Issue', 'Campus Environment', 'Harassment']

export default function ComplaintSubmit() {
    const { user } = useAuth()
    const { notify, logAction } = useGlobal()
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        title: '',
        category: categories[0],
        description: '',
        location: '',
        isAnonymous: false,
        isSafeMode: false,
        priority: 'Normal',
        evidence: null,
        image: null
    })

    const handleImageUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                notify('Image size should be less than 2MB', 'error')
                return
            }
            const reader = new FileReader()
            reader.onloadend = () => {
                setFormData({ ...formData, image: reader.result })
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        const complaintData = {
            ...formData,
            status: 'New',
            studentId: formData.isAnonymous ? null : user?.id,
            studentName: formData.isAnonymous ? 'Anonymous' : user?.name,
            userId: formData.isAnonymous ? null : user?.id,
            userName: formData.isAnonymous ? 'Anonymous' : user?.name,
            userRole: user?.role,
            history: [{ status: 'New', updatedBy: 'System', timestamp: new Date().toISOString() }]
        }

        const newComplaint = db.add(DB_KEYS.COMPLAINTS, complaintData)

        logAction('Submit Complaint', user?.id, { complaintId: newComplaint.id, category: formData.category })
        notify('Complaint submitted successfully', 'success')
        navigate('/')
    }

    return (
        <div className={`max-w-2xl mx-auto p-8 rounded-lg shadow transition-colors duration-300 ${formData.isSafeMode ? 'bg-gray-100 dark:bg-gray-800' : 'bg-white dark:bg-gray-800'}`}>
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Submit a Complaint</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Safe Mode Toggle */}
                <div className="flex items-center justify-between bg-red-50 dark:bg-red-900/20 p-4 rounded-md border border-red-100 dark:border-red-900/50">
                    <div>
                        <h3 className="text-sm font-medium text-red-800 dark:text-red-300">Harassment Safe Mode</h3>
                        <p className="text-xs text-red-600 dark:text-red-400">Discreetly submit sensitive issues. Only special admins can view.</p>
                    </div>
                    <Switch
                        checked={formData.isSafeMode}
                        onChange={(checked) => setFormData({ ...formData, isSafeMode: checked, category: checked ? 'Harassment' : formData.category })}
                        className={`${formData.isSafeMode ? 'bg-red-600' : 'bg-gray-200'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none`}
                    >
                        <span className={`${formData.isSafeMode ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                    </Switch>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                    <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                    />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                        <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            disabled={formData.isSafeMode}
                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Location / Room</label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder="e.g., Lab 2, Canteen"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                    <textarea
                        rows={4}
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Upload Image (Optional)
                    </label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="block w-full text-sm text-gray-500 dark:text-gray-400
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-md file:border-0
                            file:text-sm file:font-semibold
                            file:bg-indigo-50 file:text-indigo-700
                            hover:file:bg-indigo-100
                            dark:file:bg-indigo-900 dark:file:text-indigo-300"
                    />
                    {formData.image && (
                        <img src={formData.image} alt="Preview" className="mt-2 h-32 w-auto rounded border" />
                    )}
                </div>

                <FileUpload onFileSelect={(file) => setFormData({ ...formData, evidence: file })} label="Evidence / Screenshot (Optional)" />

                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <input
                            id="anonymous"
                            type="checkbox"
                            checked={formData.isAnonymous}
                            onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                        />
                        <label htmlFor="anonymous" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                            Submit Anonymously
                        </label>
                    </div>

                    <div className="flex items-center">
                        <label className="mr-2 text-sm text-gray-700 dark:text-gray-300">Priority:</label>
                        <select
                            value={formData.priority}
                            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                            className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm p-1 border"
                        >
                            <option>Normal</option>
                            <option>High</option>
                            <option>Urgent</option>
                        </select>
                    </div>
                </div>

                <button
                    type="submit"
                    className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                    Submit Complaint
                </button>
            </form>
        </div>
    )
}
