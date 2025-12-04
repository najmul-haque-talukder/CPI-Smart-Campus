import { useState } from 'react'
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/solid'

export default function FileUpload({ onFileSelect, label = "Upload File" }) {
    const [preview, setPreview] = useState(null)
    const [error, setError] = useState(null)

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (!file) return

        // Size limit (e.g., 2MB)
        if (file.size > 2 * 1024 * 1024) {
            setError('File size must be less than 2MB')
            return
        }

        const reader = new FileReader()
        reader.onloadend = () => {
            setPreview(reader.result)
            setError(null)
            onFileSelect(reader.result)
        }
        reader.readAsDataURL(file)
    }

    const clearFile = () => {
        setPreview(null)
        onFileSelect(null)
        setError(null)
    }

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 dark:border-gray-600 px-6 py-10">
                {preview ? (
                    <div className="relative">
                        <img src={preview} alt="Preview" className="max-h-48 rounded-md" />
                        <button
                            type="button"
                            onClick={clearFile}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                            <XMarkIcon className="h-4 w-4" />
                        </button>
                    </div>
                ) : (
                    <div className="text-center">
                        <PhotoIcon className="mx-auto h-12 w-12 text-gray-300" aria-hidden="true" />
                        <div className="mt-4 flex text-sm leading-6 text-gray-600 dark:text-gray-400">
                            <label
                                htmlFor="file-upload"
                                className="relative cursor-pointer rounded-md bg-white dark:bg-gray-800 font-semibold text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500"
                            >
                                <span>Upload a file</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs leading-5 text-gray-600 dark:text-gray-400">PNG, JPG up to 2MB</p>
                        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
                    </div>
                )}
            </div>
        </div>
    )
}
