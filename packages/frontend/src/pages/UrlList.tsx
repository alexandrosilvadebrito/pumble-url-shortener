import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchUrls, deleteUrl, UrlRecord } from '../api/urls';
import {
  LinkIcon,
  PlusIcon,
  CopyIcon,
  TrashIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XCircleIcon,
  ArrowUpIcon,
} from '../components/Icons';

function UrlList() {
  const [urls, setUrls] = useState<UrlRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const limit = 20;

  useEffect(() => {
    loadUrls();
  }, [page]);

  async function loadUrls() {
    try {
      setLoading(true);
      const response = await fetchUrls({ limit, offset: page * limit });
      if (response.success) {
        setUrls(response.data);
        setTotal(response.pagination.total);
      } else {
        setError('Failed to load URLs');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(shortCode: string) {
    if (!confirm(`Are you sure you want to delete "${shortCode}"?`)) return;

    try {
      const response = await deleteUrl(shortCode);
      if (response.success) {
        setUrls(urls.filter((u) => u.short_code !== shortCode));
        setTotal(total - 1);
        showToast('URL deleted successfully');
      } else {
        showToast(response.error || 'Failed to delete URL');
      }
    } catch {
      showToast('Failed to delete URL');
    }
  }

  function copyToClipboard(shortCode: string) {
    const shortUrl = `${window.location.origin}/s/${shortCode}`;
    navigator.clipboard.writeText(shortUrl);
    showToast('Copied to clipboard!');
  }

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }

  const totalPages = Math.ceil(total / limit);

  if (loading && urls.length === 0) {
    return (
      <div className="loading">
        <div className="spinner" />
        <span>Loading URLs...</span>
      </div>
    );
  }

  return (
    <div>
      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      {/* Page Header */}
      <div
        className="page-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1>All URLs</h1>
          <p>Manage your {total} shortened URLs</p>
        </div>
        <Link to="/create">
          <button className="primary">
            <PlusIcon style={{ width: '16px', height: '16px' }} />
            Create New
          </button>
        </Link>
      </div>

      {error && (
        <div className="alert error" style={{ marginBottom: '24px' }}>
          <XCircleIcon className="alert-icon" />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        {urls.length > 0 ? (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Short Code</th>
                    <th>Original URL</th>
                    <th>Clicks</th>
                    <th>Created</th>
                    <th style={{ width: '140px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {urls.map((url) => (
                    <tr key={url.id}>
                      <td>
                        <span className="short-code">{url.short_code}</span>
                      </td>
                      <td className="url-cell">
                        <a
                          href={url.original_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="url-text"
                          title={url.original_url}
                        >
                          {url.original_url}
                        </a>
                      </td>
                      <td>
                        <span className="clicks-badge">
                          <ArrowUpIcon style={{ width: '14px', height: '14px' }} />
                          {url.clicks}
                        </span>
                      </td>
                      <td>
                        <span className="date-text">
                          {new Date(url.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button
                            className="secondary"
                            onClick={() => copyToClipboard(url.short_code)}
                            style={{ padding: '6px 12px', fontSize: '13px' }}
                          >
                            <CopyIcon style={{ width: '14px', height: '14px' }} />
                            Copy
                          </button>
                          <button
                            className="ghost"
                            onClick={() => handleDelete(url.short_code)}
                            style={{
                              padding: '6px 8px',
                              color: 'var(--danger-400)',
                            }}
                          >
                            <TrashIcon style={{ width: '16px', height: '16px' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="secondary"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                  style={{ padding: '8px 14px' }}
                >
                  <ChevronLeftIcon style={{ width: '16px', height: '16px' }} />
                  Previous
                </button>
                <span className="pagination-info">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  className="secondary"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage(page + 1)}
                  style={{ padding: '8px 14px' }}
                >
                  Next
                  <ChevronRightIcon style={{ width: '16px', height: '16px' }} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <LinkIcon />
            </div>
            <h3>No URLs found</h3>
            <p>Create your first short URL to get started</p>
            <Link to="/create">
              <button className="primary">Create Short URL</button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default UrlList;
