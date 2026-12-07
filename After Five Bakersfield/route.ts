import { NextResponse } from 'next/server';

type AirtableRecord = { id: string; fields: Record<string, unknown> };
type PublicEvent = {
  id: string;
  title: string;
  category: 'Networking' | 'Arts & Social' | 'Volunteering';
  start: string;
  end: string;
  venue: string;
  address: string;
  cost: string;
  nonmembers: string;
  alone: string;
  organizer: string;
  organizerUrl: string;
  accent: 'orange' | 'blue' | 'green';
};

const previewEvents = (status: string): PublicEvent[] => {
  if (status === 'Approved') {
    return [
      {
        id: 'bmoa-art-after-dark-season-of-light',
        title: 'Art After Dark: Season of Light',
        category: 'Arts & Social',
        start: '2026-12-10T18:00:00-08:00',
        end: '2026-12-10T20:00:00-08:00',
        venue: 'Bakersfield Museum of Art',
        address: '1930 R St, Bakersfield, CA 93301',
        cost: 'Members free; adults listed at $12',
        nonmembers: 'Yes — public event; confirm event-specific ticketing',
        alone: 'This is a welcoming after-hours museum event with art, music, food, drinks, and hands-on activities, so arriving solo gives you several easy ways to participate.',
        organizer: 'Bakersfield Museum of Art',
        organizerUrl: 'https://www.bmoa.org/artafterdark',
        accent: 'blue',
      },
      {
        id: 'blue-zones-dine-with-dignity-mercy-house-2026-12-10',
        title: 'Volunteer Opportunity: Dine with Dignity with Mercy House',
        category: 'Volunteering',
        start: '2026-12-10T16:15:00-08:00',
        end: '2026-12-10T18:30:00-08:00',
        venue: 'Mercy House',
        address: '1900 E. Brundage Lane, Bakersfield, CA 93307',
        cost: 'Free',
        nonmembers: 'Yes — public volunteer opportunity; volunteers must be 18+',
        alone: 'You’ll join a hosted service team, with a clear role serving dinner. Complete the Mercy House registration and waiver before attending.',
        organizer: 'Blue Zones Project — Bakersfield',
        organizerUrl: 'https://www.eventbrite.com/e/volunteer-opportunity-dine-with-dignity-with-mercy-house-bzp-bakersfield-tickets-2005728072658',
        accent: 'green',
      },
      {
        id: 'kcshrm-holiday-networking-hr-awards-2026',
        title: '2nd Annual Holiday Networking & HR Awards',
        category: 'Networking',
        start: '2026-12-11T08:30:00-08:00',
        end: '2026-12-11T10:00:00-08:00',
        venue: 'Legends Event Center',
        address: '7900 Downing Ave, Bakersfield, CA 93308',
        cost: 'See organizer registration',
        nonmembers: 'Not stated — confirm with organizer',
        alone: 'The event is designed around professional connection and recognition; registration and the awards program provide a clear starting point for attending solo.',
        organizer: 'Kern County SHRM',
        organizerUrl: 'https://kcshrm.wildapricot.org/event-6778870',
        accent: 'orange',
      },
      {
        id: 'fox-theater-gary-allan',
        title: 'Michael Blaustein: The Taste Me Tour',
        category: 'Arts & Social',
        start: '2026-12-11T19:00:00-08:00',
        end: '2026-12-11T21:30:00-08:00',
        venue: 'The Historic Bakersfield Fox Theater',
        address: '2001 H Street, Bakersfield, CA 93301',
        cost: 'See official ticket page',
        nonmembers: 'Yes — public ticketed event',
        alone: 'This is a public ticketed show; arriving solo is straightforward, with seating handled by your ticket.',
        organizer: 'The Historic Bakersfield Fox Theater',
        organizerUrl: 'https://tixr.com/e/184683',
        accent: 'orange',
      },
    ];
  }
  return [];
};

const field = (fields: Record<string, unknown>, ...names: string[]) => {
  for (const name of names) {
    const value = fields[name];
    if (value !== undefined && value !== null && value !== '') {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
      return JSON.stringify(value);
    }
  }
  return '';
};

const category = (value: string): PublicEvent['category'] => {
  if (value === 'Networking' || value === 'Volunteering') return value;
  return 'Arts & Social';
};

const accent = (value: string): PublicEvent['accent'] => {
  if (value === 'blue' || value === 'green') return value;
  return 'orange';
};

function normalize(record: AirtableRecord): PublicEvent | null {
  const status = field(record.fields, 'Status', 'status');
  const start = field(record.fields, 'Start', 'Start time', 'start');
  if (status !== 'Approved' || !start || Number.isNaN(new Date(start).getTime()) || new Date(start) <= new Date()) return null;
  return {
    id: record.id,
    title: field(record.fields, 'Event name', 'Event Name', 'Title', 'title'),
    category: category(field(record.fields, 'Category', 'category')),
    start,
    end: field(record.fields, 'End', 'End time', 'end') || start,
    venue: field(record.fields, 'Venue', 'venue'),
    address: field(record.fields, 'Address', 'address'),
    cost: field(record.fields, 'Cost', 'cost'),
    nonmembers: field(record.fields, 'Nonmembers', 'Nonmembers can attend', 'nonmembers'),
    alone: field(record.fields, 'Coming alone', 'What to expect alone', 'alone'),
    organizer: field(record.fields, 'Organizer', 'organizer'),
    organizerUrl: field(record.fields, 'Organizer URL', 'RSVP URL', 'Event URL', 'organizerUrl'),
    accent: accent(field(record.fields, 'Accent', 'accent')),
  };
}

async function fetchAirtable(): Promise<PublicEvent[]> {
  const token = process.env.AIRTABLE_PAT;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_TABLE_NAME;
  if (!token || !baseId || !table) throw new Error('Airtable is not configured');

  const records: AirtableRecord[] = [];
  let offset = '';
  do {
    const params = new URLSearchParams({ pageSize: '100' });
    if (process.env.AIRTABLE_VIEW) params.set('view', process.env.AIRTABLE_VIEW);
    if (offset) params.set('offset', offset);
    const response = await fetch(`https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}?${params}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) throw new Error(`Airtable request failed with ${response.status}`);
    const page = (await response.json()) as { records: AirtableRecord[]; offset?: string };
    records.push(...page.records);
    offset = page.offset ?? '';
  } while (offset);

  return records.map(normalize).filter((event): event is PublicEvent => Boolean(event)).sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
}

export async function GET(request: Request) {
  if (process.env.AFB_PREVIEW_FIXTURE === 'true' && process.env.NODE_ENV !== 'production') {
    const previewStatus = new URL(request.url).searchParams.get('previewStatus') ?? process.env.AFB_PREVIEW_STATUS ?? 'Needs review';
    return NextResponse.json(previewEvents(previewStatus));
  }
  try {
    return NextResponse.json(await fetchAirtable(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Unable to load event listings', error);
    if (process.env.AFB_SEEDED_EVENTS === 'true') {
      return NextResponse.json(previewEvents('Approved'), { headers: { 'Cache-Control': 'no-store' } });
    }
    return NextResponse.json({ error: 'Event listings are not configured yet.' }, { status: 503 });
  }
}
