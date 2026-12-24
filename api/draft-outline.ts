import {
  draftOutlineFromRequest,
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
      try {
        body = JSON.parse(req.body) as Record<string, unknown>;
      } catch {
        res.status(400).json({ error: 'Invalid JSON request body.' });
        return;
      }
    } else if (req.body && typeof req.body === 'object') {
      body = req.body as Record<string, unknown>;
    }

    const result = await draftOutlineFromRequest(body);
    res.status(200).json({ outline: result });
  } catch (error) {
    if (error instanceof TopicGenerationError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }
    const message =
      error instanceof Error ? error.message : 'Unexpected error drafting outline.';
    res.status(500).json({ error: message });
  }
}
