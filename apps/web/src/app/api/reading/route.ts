import { NextResponse } from 'next/server';
import { synthesizeReading, type ReadingInput } from '@/lib/reading/synthesize';
import { isZodiacSign } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: Partial<ReadingInput>;
  try {
    body = (await request.json()) as Partial<ReadingInput>;
  } catch {
    return NextResponse.json({ error: 'Request body must be JSON.' }, { status: 400 });
  }

  const texts = Array.isArray(body.texts) ? body.texts.filter((t) => typeof t === 'string') : [];
  if (texts.length === 0) {
    return NextResponse.json({ error: 'Provide the cluster "texts".' }, { status: 400 });
  }

  const input: ReadingInput = {
    headline: typeof body.headline === 'string' ? body.headline : 'Your Reading',
    theme: typeof body.theme === 'string' ? body.theme : 'the day ahead',
    tagline: typeof body.tagline === 'string' ? body.tagline : '',
    texts,
    signs: Array.isArray(body.signs) ? body.signs.filter(isZodiacSign) : [],
    sources: Array.isArray(body.sources) ? body.sources.filter((s) => typeof s === 'string') : [],
    subject: typeof body.subject === 'string' ? body.subject : undefined,
  };

  try {
    const reading = await synthesizeReading(input);
    return NextResponse.json(reading);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not write the reading.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
