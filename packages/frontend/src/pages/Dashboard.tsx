import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchAnalytics, AnalyticsData, UrlRecord } from '../api/urls';
import {
  LinkIcon,
  MousePointerClickIcon,
  TrendingUpIcon,
  PlusIcon,
  ChevronRightIcon,
  XCircleIcon,
  ArrowUpIcon,
} from '../components/Icons';

function Dashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      setLoading(true);
      const response = await fetchAnalytics();
      if (response.success) {
        setAnalytics(response.data);
      } else {
        setError('Failed to load analytics');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert error">
        <XCircleIcon className="alert-icon" />
        <span>{error}</span>
      </div>
    );
  }

  const avgClicks = analytics?.totalUrls
    ? (analytics.totalClicks / analytics.totalUrls).toFixed(1)
    : '0';

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your URL shortening service</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid" style={{ marginBottom: '32px' }}>
        <div className="card stat-card">
          <div className="stat-icon primary">
            <LinkIcon />
          </div>
          <div className="stat-value">{analytics?.totalUrls || 0}</div>
          <div className="stat-label">Total URLs</div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon success">
            <MousePointerClickIcon />
          </div>
          <div className="stat-value">{analytics?.totalClicks || 0}</div>
          <div className="stat-label">Total Clicks</div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon warning">
            <TrendingUpIcon />
          </div>
          <div className="stat-value">{avgClicks}</div>
          <div className="stat-label">Avg. Clicks per URL</div>
        </div>
      </div>

      {/* Quick Create Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <h2 style={{ marginBottom: '4px', fontSize: '18px' }}>
                Shorten a new URL
              </h2>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '14px', margin: 0 }}>
                Create short, memorable links for your long URLs
              </p>
            </div>
            <Link to="/create">
              <button className="primary">
                <PlusIcon style={{ width: '16px', height: '16px' }} />
                Create Short URL
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Top URLs Table */}
      <div className="card">
        <div className="card-header">
          <h2>Top Performing URLs</h2>
          <Link to="/urls">
            <button className="ghost">
              View all
              <ChevronRightIcon style={{ width: '16px', height: '16px' }} />
            </button>
          </Link>
        </div>

        {analytics?.topUrls && analytics.topUrls.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Short Code</th>
                  <th>Original URL</th>
                  <th>Clicks</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {analytics.topUrls.slice(0, 5).map((url: UrlRecord) => (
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <LinkIcon />
            </div>
            <h3>No URLs yet</h3>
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

export default Dashboard;
