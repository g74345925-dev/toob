const allowedVideoIds = new Set([
    'c5_0NPftdlY',
    'uvxoNlMqilg',
    '__P9OMgoLNs',
    'm-bvW4pKT68',
    'LxVv4QneUuU',
    'Fhg3KsDkMJM',
    'b5b49Vu-9SM',
    'Soy4jGPHr3g',
    'F38EuG2dAyM',
    '0iVlSNpq8i8',
    'UsjsYMo3O1Q',
    'sqK-jh4TDXo',
    'dB8QCac8FSM',
    'kqj7b59D85Y',
    'LiRFOeh0jNE',
    'FftLImzl1-k',
    '5QKi11_Y6Vc',
    's742C0v5SFI',
    'lJWzk4K9mjc',
    'PaHoRFBHZm0',
    'dI1j38zsx98',
    '5hgSET4bpbk',
    'TC80uw4HgCw',
    '-2FCAZLhh-Y',
    'YreLAuvJdN0',
    'xipClcza6fw',
    '9nFBnro15vY',
    'wTW6WZV2HIM'
]);

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
};

type YouTubeItem = {
    snippet?: {
        channelId?: string;
        title?: string;
        thumbnails?: {
            default?: { url?: string };
            medium?: { url?: string };
            high?: { url?: string };
        };
    };
};

type YouTubeResponse = {
    items?: YouTubeItem[];
};

function jsonResponse(
    payload: Record<string, unknown>,
    status = 200,
    cacheControl = 'no-store'
): Response {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            ...corsHeaders,
            'Cache-Control': cacheControl,
            'Content-Type': 'application/json; charset=utf-8'
        }
    });
}

async function fetchYouTubeResource(
    resource: 'videos' | 'channels',
    id: string,
    apiKey: string
): Promise<YouTubeResponse> {
    const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('id', id);
    url.searchParams.set('key', apiKey);

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`YouTube Data API returned HTTP ${response.status}.`);
    }
    return await response.json() as YouTubeResponse;
}

Deno.serve(async (request: Request): Promise<Response> => {
    if (request.method === 'OPTIONS') {
        return new Response(null, { headers: corsHeaders });
    }
    if (request.method !== 'GET') {
        return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    const videoId = new URL(request.url).searchParams.get('videoId') ?? '';
    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return jsonResponse({ error: 'A valid YouTube video ID is required.' }, 400);
    }
    if (!allowedVideoIds.has(videoId)) {
        return jsonResponse({ error: 'This video is not enabled for avatar lookup.' }, 403);
    }

    const apiKey = Deno.env.get('YOUTUBE_API_KEY');
    if (!apiKey) {
        return jsonResponse({ error: 'The YouTube API key is not configured.' }, 503);
    }

    try {
        const video = await fetchYouTubeResource('videos', videoId, apiKey);
        const videoSnippet = video.items?.[0]?.snippet;
        const channelId = videoSnippet?.channelId;
        if (!channelId) {
            return jsonResponse({ error: 'The YouTube video was not found.' }, 404);
        }

        const channel = await fetchYouTubeResource('channels', channelId, apiKey);
        const channelSnippet = channel.items?.[0]?.snippet;
        const avatarUrl = channelSnippet?.thumbnails?.high?.url
            ?? channelSnippet?.thumbnails?.medium?.url
            ?? channelSnippet?.thumbnails?.default?.url;
        if (!avatarUrl || !avatarUrl.startsWith('https://')) {
            throw new Error('YouTube did not return a valid channel avatar URL.');
        }

        return jsonResponse({
            videoId,
            channelId,
            channelName: channelSnippet?.title ?? videoSnippet?.title ?? '',
            avatarUrl
        }, 200, 'public, max-age=86400, s-maxage=86400');
    } catch (error) {
        console.error('YouTube channel avatar lookup failed:', error);
        return jsonResponse({ error: 'YouTube channel avatar lookup failed.' }, 502);
    }
});
