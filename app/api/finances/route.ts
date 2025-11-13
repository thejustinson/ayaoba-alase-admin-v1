import { NextResponse } from 'next/server';
import { getFinanceSummary } from '@/lib/sheets';

export async function GET() {
  try {
    const summary = await getFinanceSummary();
    return NextResponse.json(summary);
  } catch (error) {
    console.error('Error fetching finance summary:', error);
    return NextResponse.json(
      { error: 'Failed to fetch finance summary' },
      { status: 500 }
    );
  }
}

