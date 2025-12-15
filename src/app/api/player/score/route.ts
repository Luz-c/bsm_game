import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/config/db';

/**
 * POST /api/player/score - Enregistrer un nouveau score
 */
export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { score } = body;

    if (typeof score !== 'number') {
      return NextResponse.json({ error: 'Invalid score' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const newScore = await prisma.score.create({
      data: {
        score,
        userId: user.id,
        userName: user.name || 'Anonymous',
        userAvatar: user.avatar,
      },
    });

    return NextResponse.json(newScore, { status: 201 });
  } catch (error) {
    console.error('POST /api/player/score:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
