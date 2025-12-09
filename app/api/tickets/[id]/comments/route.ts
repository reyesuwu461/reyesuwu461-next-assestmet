import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import prisma from '@/lib/prisma';

// GET /api/tickets/[id]/comments - Get all comments for a ticket
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    // Check permissions
    const isAgent = session.user.role === 'AGENT';
    const isOwner = ticket.createdById === session.user.id;

    if (!isAgent && !isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get comments, filter internal ones if not agent
    const comments = await prisma.comment.findMany({
      where: {
        ticketId: id,
        ...(isAgent ? {} : { isInternal: false }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

// POST /api/tickets/[id]/comments - Add a comment to a ticket
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('[COMMENT] Session user:', {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role
    });

    const body = await request.json();
    const { message, isInternal } = body;

    if (!message || message.trim() === '') {
      return NextResponse.json(
        { error: 'Comment message is required' },
        { status: 400 }
      );
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    console.log('[COMMENT] Ticket found:', { id: ticket.id, createdById: ticket.createdById });

    // Verify user exists in database
    const userExists = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!userExists) {
      console.error('[COMMENT] User not found in database:', session.user.id);
      return NextResponse.json({ 
        error: 'User session is invalid. Please log out and log in again.' 
      }, { status: 401 });
    }

    console.log('[COMMENT] User exists:', { id: userExists.id, email: userExists.email });

    // Check permissions
    const isAgent = session.user.role === 'AGENT';
    const isOwner = ticket.createdById === session.user.id;

    if (!isAgent && !isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Only agents can create internal comments
    const commentIsInternal = isAgent && isInternal === true;

    const comment = await prisma.comment.create({
      data: {
        message,
        ticketId: id,
        userId: session.user.id,
        isInternal: commentIsInternal,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // Update ticket's firstResponseAt if this is the first agent response
    if (isAgent && !ticket.firstResponseAt) {
      await prisma.ticket.update({
        where: { id },
        data: { firstResponseAt: new Date() },
      });
    }

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}
