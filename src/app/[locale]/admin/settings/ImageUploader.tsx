'use client';

import { useState } from 'react';
import { UploadCloud, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface ImageUploaderProps {
    name: string;
    label: string;
    description?: string;
    defaultValue?: string;
}

export function ImageUploader({ name, label, description, defaultValue }: ImageUploaderProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(defaultValue || null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);
        setIsUploading(true);
        
        // Immediately show a local preview while uploading
        const localPreview = URL.createObjectURL(file);
        setPreviewUrl(localPreview);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            
            if (data.success && data.url) {
                setPreviewUrl(data.url);
            } else {
                setError(data.error || 'Upload failed');
                setPreviewUrl(defaultValue || null);
            }
        } catch (err) {
            console.error(err);
            setError('Network error');
            setPreviewUrl(defaultValue || null);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-200">{label}</label>
            {description && <p className="text-xs text-zinc-500">{description}</p>}
            
            <div className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-zinc-700 hover:border-primary transition-colors bg-zinc-950/50 rounded-lg overflow-hidden group">
                {previewUrl ? (
                    <div className="absolute inset-0 w-full h-full">
                        <img src={previewUrl} alt={label} className="w-full h-full object-cover opacity-60 group-hover:opacity-30 transition-opacity" />
                    </div>
                ) : null}
                
                <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center pointer-events-none z-10 transition-opacity">
                    {isUploading ? (
                        <Loader2 className="animate-spin text-primary mb-2" size={24} />
                    ) : (
                        <UploadCloud className={`mb-2 ${previewUrl ? 'text-white' : 'text-zinc-500'}`} size={24} />
                    )}
                    <span className="text-xs font-mono uppercase tracking-widest text-zinc-300 bg-black/50 px-3 py-1 rounded backdrop-blur-sm">
                        {isUploading ? 'Uploading...' : (previewUrl ? 'Change Image' : 'Select Image')}
                    </span>
                    {error && <span className="text-xs text-red-400 mt-2 bg-black/50 px-2 py-1 rounded flex items-center gap-1"><AlertCircle size={12}/> {error}</span>}
                </div>
                
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    disabled={isUploading}
                />
            </div>

            {/* Hidden input to submit the actual URL value with the form */}
            <input type="hidden" name={name} value={previewUrl || ''} />
        </div>
    );
}
