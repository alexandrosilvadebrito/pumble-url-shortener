const API_BASE = '/api';

export interface UrlRecord {
  id: number;
  short_code: string;
  original_url: string;
  workspace_id: string | null;
  user_id: string | null;
  channel_id: string | null;
  clicks: number;
  created_at: string;
  last_clicked_at: string | null;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
}

export interface AnalyticsData {
  totalUrls: number;
  totalClicks: number;
  topUrls: UrlRecord[];
}

export async function fetchUrls(
  params: { limit?: number; offset?: number; workspaceId?: string; userId?: string } = {}
): Promise<PaginatedResponse<UrlRecord>> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());
  if (params.workspaceId) searchParams.set('workspaceId', params.workspaceId);
  if (params.userId) searchParams.set('userId', params.userId);

  const response = await fetch(`${API_BASE}/urls?${searchParams}`);
  return response.json();
}

export async function fetchUrl(shortCode: string): Promise<{ success: boolean; data: UrlRecord }> {
  const response = await fetch(`${API_BASE}/urls/${shortCode}`);
  return response.json();
}

export async function createUrl(data: {
  url: string;
  customCode?: string;
  workspaceId?: string;
  userId?: string;
}): Promise<{
  success: boolean;
  data?: {
    shortCode: string;
    shortUrl: string;
    originalUrl: string;
    isNew: boolean;
  };
  error?: string;
}> {
  const response = await fetch(`${API_BASE}/urls`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deleteUrl(
  shortCode: string,
  userId?: string
): Promise<{ success: boolean; error?: string }> {
  const params = userId ? `?userId=${userId}` : '';
  const response = await fetch(`${API_BASE}/urls/${shortCode}${params}`, {
    method: 'DELETE',
  });
  return response.json();
}

export async function fetchAnalytics(
  workspaceId?: string
): Promise<{ success: boolean; data: AnalyticsData }> {
  const params = workspaceId ? `?workspaceId=${workspaceId}` : '';
  const response = await fetch(`${API_BASE}/analytics${params}`);
  return response.json();
}
