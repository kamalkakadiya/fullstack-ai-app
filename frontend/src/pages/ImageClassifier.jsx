import { useEffect, useState } from 'react';
import FileUploader from '../components/FileUploader';
import { classifyImage } from '../services/api';

function ImageClassifier() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelect(selected) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setResult(null);
    setError('');
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setError('Please select a JPEG, PNG, or WEBP image first.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await classifyImage(file);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Image classification failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Image Classification Interface</h1>
          <p className="page-desc">
            Experiment 8: Multipart upload via FormData → Pillow validation & feature classifier → MongoDB.
          </p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleUpload} className="stack-form">
          <FileUploader
            onFileSelect={handleFileSelect}
            selectedFile={file}
            previewUrl={previewUrl}
          />

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading || !file}>
              {loading ? 'Classifying...' : 'Upload & Classify'}
            </button>
            {file && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setFile(null);
                  setPreviewUrl('');
                  setResult(null);
                  setError('');
                }}
              >
                Reset
              </button>
            )}
          </div>
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {result && (
          <div className="result-card">
            <div className="result-header">
              <span className="label-badge label-image">{result.label}</span>
              <span className="confidence-text">
                Confidence: <strong>{Math.round(result.confidence * 100)}%</strong>
              </span>
            </div>
            {result.metadata && (
              <div className="meta-grid">
                <div>Dimensions: <strong>{result.metadata.width} × {result.metadata.height}</strong></div>
                <div>Format: <strong>{result.metadata.format}</strong></div>
                <div>Brightness: <strong>{result.metadata.brightness}</strong></div>
                <div>Saturation: <strong>{result.metadata.saturation}</strong></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ImageClassifier;
