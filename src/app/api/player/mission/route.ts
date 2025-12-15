import { auth } from '@clerk/nextjs/server';
import prisma from '@/config/db';

// GET /api/player/mission - Récupérer la mission du jour
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: { mission: true },
    });

    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    if (!user.mission) {
      // Créer une nouvelle mission si elle n'existe pas
      const newMission = await prisma.mission.create({
        data: {
          userId: user.id,
          progress: 0,
          max: 3,
          reward: 50,
          lastResetDate: new Date(),
        },
      });
      return Response.json(newMission);
    }

    return Response.json(user.mission);
  } catch (error) {
    console.error('GET /api/player/mission:', error);
    return Response.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT /api/player/mission - Mettre à jour la progression de la mission
export async function PUT(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { progress } = body;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const mission = await prisma.mission.update({
      where: { userId: user.id },
      data: {
        progress: progress ?? undefined,
        lastResetDate: new Date(),
      },
    });

    return Response.json(mission);
  } catch (error) {
    console.error('PUT /api/player/mission:', error);
    return Response.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
