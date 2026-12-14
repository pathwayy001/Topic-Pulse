import {
  generateTopicsFromRequest,
  TopicGenerationError,
} from '../src/server/topicEngine.ts';

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  try {
    let body: Record<string, unknown> = {};
    if (typeof req.body === 'string') {
      body = JSON.parse(req.body) as Record<string, unknown>;
    } else if (req.body && typeof req.body === 'object') {
      body = req.body as Record<string, unknown>;
    }

    const result = await generateTopicsFromRequest(body);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof TopicGenerationError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }
    const message =
      error instanceof Error ? error.message : 'Unexpected error generating topics.';
    res.status(500).json({ error: message });
  }
}
