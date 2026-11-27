import { useRef, useState } from 'react';
import { analyzeSentiment } from '../services/api';

function Sentiment() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  function toggleSpeech() {
    if (!speechSupported) {
      setError('Web Speech API is not supported in this browser. Use the text box below.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setError('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((res) => res[0].transcript)
        .join('');
      setText(transcript);
    };

    recognition.onerror = (event) => {
      setError(`Speech recognition error: ${event.error}`);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Please enter or dictate some text before analyzing.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await analyzeSentiment(trimmed);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Sentiment request failed. Check Flask backend.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Sentiment Analysis & Voice Input</h1>
          <p className="page-desc">
            Experiments 6 & 9: Browser Web Speech API + Flask <code>POST /api/sentiment</code> + MongoDB storage.
          </p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="stack-form">
          <div className="form-top-row">
            <label htmlFor="sentiment-input" className="field-label">
              Enter text or dictate with microphone
            </label>
            <button
              type="button"
              className={`btn ${listening ? 'btn-danger' : 'btn-secondary'}`}
              onClick={toggleSpeech}
            >
              {listening ? 'Stop Listening' : '🎤 Speak (Web Speech API)'}
            </button>
          </div>

          {!speechSupported && (
            <p className="hint-text">
              Note: Browser SpeechRecognition is unavailable here; fallback text input works normally.
            </p>
          )}

          <textarea
            id="sentiment-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Example: The React and Flask application is fast, clean, and very helpful!"
            className="text-area"
          />

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze Sentiment'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setText('');
                setResult(null);
                setError('');
              }}
            >
              Clear
            </button>
          </div>
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {result && (
          <div className="result-card">
            <div className="result-header">
              <span className={`label-badge label-${result.label}`}>
                {result.label.toUpperCase()}
              </span>
              <span className="confidence-text">
                Confidence: <strong>{Math.round(result.score * 100)}%</strong>
              </span>
            </div>
            <p className="result-quote">“{result.text}”</p>
            <div className="result-meta">
              Saved record ID: <code>{result.id}</code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sentiment;
