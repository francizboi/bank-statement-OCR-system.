
import React, { useState, useCallback, useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { FileIcon } from './icons/FileIcon';

interface FileUploadProps {
    onFileSelect: (file: File) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDragIn = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            setIsDragging(true);
        }
    }, []);

    const handleDragOut = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/') || file.type === 'application/pdf') {
                setSelectedFile(file);
                onFileSelect(file);
            }
            e.dataTransfer.clearData();
        }
    }, [onFileSelect]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            setSelectedFile(file);
            onFileSelect(file);
        }
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ease-in-out cursor-pointer
                ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'}`}
            onDragEnter={handleDragIn}
            onDragLeave={handleDragOut}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={handleClick}
        >
            <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/png, image/jpeg, application/pdf"
                onChange={handleChange}
            />
            {selectedFile ? (
                 <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-400">
                    <FileIcon />
                    <p className="mt-2 font-semibold text-gray-700 dark:text-gray-300">{selectedFile.name}</p>
                    <p className="text-sm">({(selectedFile.size / 1024).toFixed(2)} KB)</p>
                    <p className="mt-4 text-sm">Click or drag another file to replace.</p>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                    <UploadIcon />
                    <p className="mt-4 font-semibold text-gray-700 dark:text-gray-300">
                        <span className="text-blue-500">Click to upload</span> or drag and drop
                    </p>
                    <p className="mt-1 text-sm">PDF, PNG, JPG</p>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
