import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUrl } from '../api/urls';
import {
  LinkIcon,
  TagIcon,
  CopyIcon,
  CheckIcon,
  PlusIcon,
  ChevronRightIcon,
  XCircleIcon,
  LightbulbIcon,
  CheckCircleIcon,
  GlobeIcon,
} from '../components/Icons';

function CreateUrl() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    shortUrl: string;
    shortCode: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    try {
      setLoading(true);
      const response = await createUrl({
        url: url.trim(),
        customCode: customCode.trim() || undefined,
      });

      if (response.success && response.data) {
        setSuccess({
          shortUrl: response.data.shortUrl,
          shortCode: response.data.shortCode,
        });
        setUrl('');
        setCustomCode('');
      } else {
        setError(response.error || 'Failed to create short URL');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard() {
    if (success) {
      navigator.clipboard.writeText(success.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function createAnother() {
    setSuccess(null);
    setUrl('');
    setCustomCode('');
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1>Create Short URL</h1>
        <p>Enter a long URL to generate a shortened link</p>
      </div>

      <div style={{ maxWidth: '560px' }}>
        {/* Success State */}
        {success ? (
          <div className="card card-padding">
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div className="success-icon-box">
                <CheckCircleIcon />
              </div>
              <h2 style={{ marginBottom: '8px', fontSize: '20px' }}>
                URL shortened successfully!
              </h2>
              <p style={{ color: 'var(--text-tertiary)', marginBottom: '24px' }}>
                Your short link is ready to share
              </p>

              {/* Short URL Display */}
              <div
                style={{
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius)',
                  padding: '16px',
                  marginBottom: '24px',
                }}
              >
                <label
                  style={{
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--text-tertiary)',
                    marginBottom: '8px',
                  }}
                >
                  Your Short URL
                </label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginTop: '8px',
                  }}
                >
                  <input
                    type="text"
                    value={success.shortUrl}
                    readOnly
                    style={{
                      flex: 1,
                      background: 'var(--bg-elevated)',
                      fontWeight: 500,
                      fontSize: '15px',
                    }}
                  />
                  <button
                    className="primary"
                    onClick={copyToClipboard}
                    style={{ minWidth: '100px' }}
                  >
                    {copied ? (
                      <>
                        <CheckIcon style={{ width: '16px', height: '16px' }} />
                        Copied!
                      </>
                    ) : (
                      <>
                        <CopyIcon style={{ width: '16px', height: '16px' }} />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button className="secondary" onClick={createAnother}>
                  <PlusIcon style={{ width: '16px', height: '16px' }} />
                  Create Another
                </button>
                <button className="ghost" onClick={() => navigate('/urls')}>
                  View All URLs
                  <ChevronRightIcon style={{ width: '16px', height: '16px' }} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Form State */
          <div className="card card-padding">
            <form onSubmit={handleSubmit}>
              {/* Error Alert */}
              {error && (
                <div className="alert error" style={{ marginBottom: '20px' }}>
                  <XCircleIcon className="alert-icon" />
                  <span>{error}</span>
                </div>
              )}

              {/* URL Input */}
              <div style={{ marginBottom: '20px' }}>
                <label>
                  Destination URL
                  <span style={{ color: 'var(--danger-400)' }}> *</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/your-long-url"
                    required
                    style={{ paddingLeft: '44px' }}
                  />
                  <GlobeIcon
                    style={{
                      position: 'absolute',
                      left: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '18px',
                      height: '18px',
                      color: 'var(--text-muted)',
                    }}
                  />
                </div>
                <p className="input-hint">Enter the full URL you want to shorten</p>
              </div>

              {/* Custom Code Input */}
              <div style={{ marginBottom: '28px' }}>
                <label>Custom Short Code</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value)}
                    placeholder="my-custom-link"
                    pattern="[a-zA-Z0-9\-_]+"
                    title="Only letters, numbers, hyphens, and underscores"
                    style={{ paddingLeft: '44px' }}
                  />
                  <TagIcon
                    style={{
                      position: 'absolute',
                      left: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '18px',
                      height: '18px',
                      color: 'var(--text-muted)',
                    }}
                  />
                </div>
                <p className="input-hint">
                  Leave empty for auto-generated code. Only letters, numbers, hyphens allowed.
                </p>
              </div>

              {/* Submit Button */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  className="primary"
                  disabled={loading}
                  style={{ flex: 1 }}
                >
                  {loading ? (
                    <>
                      <div
                        className="spinner"
                        style={{
                          width: '16px',
                          height: '16px',
                          borderWidth: '2px',
                          margin: 0,
                        }}
                      />
                      Creating...
                    </>
                  ) : (
                    <>
                      <LinkIcon style={{ width: '16px', height: '16px' }} />
                      Create Short URL
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => navigate('/urls')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Help Text */}
        <div className="info-box" style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <LightbulbIcon style={{ width: '20px', height: '20px', flexShrink: 0 }} />
            <div>
              <p className="info-box-title">Pro tip</p>
              <p className="info-box-text">
                You can also use the <code>/shorten</code> command directly in Pumble to create short URLs without leaving your conversation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateUrl;
