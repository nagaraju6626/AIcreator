export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8010';

export interface YouTubeSearchRequest {
  niche?: string | null;
  interests?: string[];
  skills?: string[];
  audience?: string[];
  platform?: string[];
  content_type?: string[];
  goal?: string[];
  current_topic?: string | null;
  learning_level?: string | null;
  video_type?: string | null;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  description: string;
  duration: string;
  publishedAt: string;
  relevanceReason: string;
  level?: string;
  category?: string;
}

export interface AskTeacherRequest {
  question: string;
  niche?: string | null;
  current_lesson?: string | null;
  learning_level?: string | null;
}

export interface TeacherResponse {
  answer: string;
  suggested_followups: string[];
}

/**
 * Fetches personalized YouTube video recommendations from the backend.
 * Handles network errors, HTTP error statuses, and malformed responses.
 */
export async function fetchYouTubeRecommendations(
  params: YouTubeSearchRequest
): Promise<YouTubeVideo[]> {
  const url = `${API_BASE_URL}/api/v1/youtube/recommendations`;
  let response: Response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
  } catch (err: any) {
    throw new Error(
      `Unable to connect to backend server at ${API_BASE_URL}. Please ensure the backend server is running.`
    );
  }

  if (!response.ok) {
    let errorMessage = `Server error (${response.status} ${response.statusText})`;
    try {
      const errJson = await response.json();
      if (errJson && errJson.detail) {
        errorMessage = errJson.detail;
      }
    } catch {
      // Body not JSON
    }
    throw new Error(errorMessage);
  }

  try {
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Unexpected data format received from recommendations API.');
    }
    return data;
  } catch (err: any) {
    if (err.message && err.message.includes('Unexpected data format')) {
      throw err;
    }
    throw new Error('Failed to parse recommendations from server.');
  }
}

/**
 * Sends a creator question to the AI Teacher backend service.
 */
export async function askAiTeacher(params: AskTeacherRequest): Promise<TeacherResponse> {
  const url = `${API_BASE_URL}/api/v1/ai/ask-teacher`;
  let response: Response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
  } catch (err: any) {
    throw new Error(`Unable to connect to AI Teacher service at ${API_BASE_URL}.`);
  }

  if (!response.ok) {
    let errorMessage = 'Failed to get answer from AI Teacher.';
    try {
      const errJson = await response.json();
      if (errJson && errJson.detail) {
        errorMessage = errJson.detail;
      }
    } catch {}
    throw new Error(errorMessage);
  }

  return response.json();
}
