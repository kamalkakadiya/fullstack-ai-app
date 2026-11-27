import { useRef } from 'react';

function FileUploader({ onFileSelect, selectedFile, previewUrl }) {
  const inputRef = useRef(null);

  function handleChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  }

  return (
    <div
      className="dropzone"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          inputRef.current?.click();
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        hidden
      />
      {previewUrl ? (
        <div className="preview-wrapper">
          <img src={previewUrl} alt="Selected preview" className="image-preview" />
          <p className="file-meta">
            {selectedFile?.name} ({Math.round((selectedFile?.size || 0) / 1024)} KB)
          </p>
        </div>
      ) : (
        <div className="dropzone-placeholder">
          <p className="dropzone-title">Click or drag & drop an image here</p>
          <p className="dropzone-sub">Supported formats: JPEG, PNG, WEBP (Max 5 MB)</p>
        </div>
      )}
    </div>
  );
}

export default FileUploader;
