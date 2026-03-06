import { useState, useRef } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import './DragDropInput.scss';

interface DragDropInputProps {
  onFileSelect: (file: File[]) => void;
  multiple?: boolean;
  extensions?: string[];
}

export default function DragDropInput({ onFileSelect, multiple = false, extensions = [] }: DragDropInputProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFiles(Array.from(e.dataTransfer.files))
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFiles(Array.from(e.target.files));
    }

  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const clearFile = (e: React.MouseEvent, file: File) => {
    e.stopPropagation();
    setSelectedFiles(prev => prev?.filter((f) => f.name !== file.name) || null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className={`drag-drop-input ${isDragging ? 'dragging' : ''} ${selectedFiles ? 'has-file' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        multiple={multiple}
        accept={extensions.length > 0 ? extensions.join(',') : undefined}
      />

      {selectedFiles ? (
        <div className="file-preview">
          {selectedFiles.map((file, index) => (
            <div key={`${file.name}-${index}`} className="file-item">
              <span className="material-icons file-icon">insert_drive_file</span>
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
              <button type="button" className="clear-btn" onClick={evt => clearFile(evt, file)}>
                <span className="material-icons">close</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="upload-prompt">
          <span className="material-icons upload-icon">cloud_upload</span>
          <p className="main-text">Drag and drop files here</p>
          <p className="sub-text">or click to browse from your computer</p>
        </div>
      )}
    </div>
  );
}
