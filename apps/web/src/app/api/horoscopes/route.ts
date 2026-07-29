import { NextResponse } from 'next/server';
import { analyze } from '@/lib/pipeline';

// Sources and the model are server-side, so never cache or pre-render this.
export const dynamic = 'force-dynamic';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be JSON.' }, { status: 400 });
  }

  const date = (body as { date?: unknown })?.date;
  if (typeof date !== 'string' || !ISO_DATE.test(date)) {
    return NextResponse.json(
      { error: 'Provide a "date" in yyyy-mm-dd format.' },
      { status: 400 },
    );
  }

  try {
    const result = await analyze(date);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Analysis failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
