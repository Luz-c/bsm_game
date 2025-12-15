import { auth } from '@clerk/nextjs/server';
import prisma from '@/config/db';
import { NextResponse } from 'next/server';

/**
 * GET /api/player - Récupérer les données du joueur authentifié
 */
export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: {
        scores: { orderBy: { date: 'desc' }, take: 10 },
        mission: true,
      },
    });

    if (!user) {
      // Créer un nouvel utilisateur s'il n'existe pas
      user = await prisma.user.create({
        data: {
          clerkId: userId,
          name: '',
          avatar: '🎮',
          achievementsIds: [],
          powerUps: { fifty: 3, hint: 3, freeze: 2, double: 1 },
        },
        include: {
          scores: true,
          mission: true,
        },
      });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('GET /api/player:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * PUT /api/player - Mettre à jour le profil du joueur
 */
export async function PUT(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, avatar, xp, level, streak, played, won, avgAttempts, bestStreak, achievementsIds, powerUps } = body;

    const user = await prisma.user.update({
      where: { clerkId: userId },
      data: {
        ...(name !== undefined && { name }),
        ...(avatar !== undefined && { avatar }),
        ...(xp !== undefined && { xp }),
        ...(level !== undefined && { level }),
        ...(streak !== undefined && { streak }),
        ...(played !== undefined && { played }),
        ...(won !== undefined && { won }),
        ...(avgAttempts !== undefined && { avgAttempts }),
        ...(bestStreak !== undefined && { bestStreak }),
        ...(achievementsIds !== undefined && { achievementsIds }),
        ...(powerUps !== undefined && { powerUps }),
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('PUT /api/player:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    const user = await prisma.user.update({
      where: { clerkId: userId },
      data: {
        name: body.name ?? undefined,
        avatar: body.avatar ?? undefined,
        level: body.level ?? undefined,
        xp: body.xp ?? undefined,
        streak: body.streak ?? undefined,
        played: body.played ?? undefined,
        won: body.won ?? undefined,
        avgAttempts: body.avgAttempts ?? undefined,
        bestStreak: body.bestStreak ?? undefined,
        achievementsIds: body.achievementsIds ?? undefined,
        powerUps: body.powerUps ?? undefined,
      },
      include: {
        scores: { orderBy: { date: 'desc' }, take: 10 },
        mission: true,
      },
    });

    return Response.json(user);
  } catch (error) {
    console.error('PUT /api/player:', error);
    return Response.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
