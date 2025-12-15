// lib/auth.ts
import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/config/db';

/**
 * Vérifie l'authentification Clerk et retourne l'utilisateur
 * @throws {Error} Si non authentifié
 */
export async function requireAuth() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('Unauthorized');
  }
  
  return { userId };
}

/**
 * Récupère ou crée un utilisateur dans la DB à partir de son clerkId
 */
export async function getOrCreateUser(clerkId: string, name?: string) {
  try {
    let user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkId,
          name: name || 'Joueur',
          avatar: '🎮',
        },
      });
    }

    return user;
  } catch (error) {
    console.error('Error in getOrCreateUser:', error);
    throw error;
  }
}

/**
 * Wrapper pour les route handlers sécurisées
 */
export async function withAuth(
  handler: (req: NextRequest, { userId }: { userId: string }) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    try {
      const { userId } = await requireAuth();
      return handler(req, { userId });
    } catch (error) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
  };
}
