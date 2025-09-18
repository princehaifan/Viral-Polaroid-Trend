
import React, { useState, useRef } from 'react';

interface ImageUploaderProps {
    onFileSelect: (file: File | null) => void;
    label: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect, label }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] || null;
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            onFileSelect(file);
        } else {
            setPreview(null);
            onFileSelect(null);
        }
    };
    
    const handleRemoveImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setPreview(null);
        onFileSelect(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <div className="w-full">
            <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
            <div
                onClick={() => fileInputRef.current?.click()}
                className="relative w-full aspect-square bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg flex flex-col justify-center items-center text-slate-500 hover:border-pink-400 hover:text-pink-500 transition-colors cursor-pointer group overflow-hidden"
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                />
                {preview ? (
                    <>
                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex justify-center items-center">
                            <button onClick={handleRemoveImage} className="absolute top-2 right-2 p-1.5 bg-white/80 rounded-full text-slate-700 hover:bg-white transition-opacity opacity-0 group-hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-pink-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                             <span className="text-white font-semibold opacity-0 group-hover:opacity-100 transition-opacity">Change Image</span>
                        </div>
                    </>
                ) : (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-sm font-medium">Click to upload</span>
                    </>
                )}
            </div>
        </div>
    );
};
