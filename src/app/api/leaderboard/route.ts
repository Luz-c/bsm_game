import { NextResponse } from 'next/server';
import prisma from '@/config/db';

/**
 * GET /api/leaderboard - Récupérer le top du classement global
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get('limit') || '10', 10);

    const scores = await prisma.score.findMany({
      orderBy: { score: 'desc' },
      take: limit,
      select: {
        score: true,
        userName: true,
        userAvatar: true,
        date: true,
      },
    });

    const leaderboard = scores.map(s => ({
      name: s.userName,
      score: s.score,
      avatar: s.userAvatar,
      date: s.date.getTime(),
    }));

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error('GET /api/leaderboard:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
