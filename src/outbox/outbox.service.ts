import { Injectable } from '@nestjs/common';
import type { DomainEvent } from '../events/domain-event.js';
import { OutboxStatus, Prisma } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

type OutboxClient = Prisma.TransactionClient | PrismaService;

@Injectable()
export class OutboxService {
  constructor(private readonly prisma: PrismaService) {}

  enqueue(topic: string, event: DomainEvent, transaction?: Prisma.TransactionClient) {
    const client: OutboxClient = transaction ?? this.prisma;
    return client.outboxEvent.create({
      data: {
        eventId: event.eventId,
        eventType: event.eventType,
        eventVersion: event.eventVersion,
        topic,
        aggregateType: event.aggregateType,
        aggregateId: event.aggregateId,
        aggregateVersion: event.aggregateVersion,
        organizationId: event.organizationId,
        workspaceId: event.workspaceId,
        actorId: event.actorId,
        correlationId: event.correlationId,
        causationId: event.causationId,
        payload: event as unknown as Prisma.InputJsonValue,
        occurredAt: new Date(event.occurredAt),
      },
    });
  }

  getPending(limit = 100) {
    return this.prisma.outboxEvent.findMany({
      where: {
        status: { in: [OutboxStatus.PENDING, OutboxStatus.FAILED] },
        OR: [{ nextAttemptAt: null }, { nextAttemptAt: { lte: new Date() } }],
      },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
  }

  markProcessing(id: string) {
    return this.prisma.outboxEvent.update({
      where: { id },
      data: { status: OutboxStatus.PROCESSING },
    });
  }

  markPublished(id: string) {
    return this.prisma.outboxEvent.update({
      where: { id },
      data: {
        status: OutboxStatus.PUBLISHED,
        publishedAt: new Date(),
        lastError: null,
        nextAttemptAt: null,
      },
    });
  }

  markFailed(id: string, error: unknown, attemptCount: number, maxAttempts: number) {
    const dead = attemptCount >= maxAttempts;
    return this.prisma.outboxEvent.update({
      where: { id },
      data: {
        status: dead ? OutboxStatus.DEAD : OutboxStatus.FAILED,
        attemptCount,
        lastError: error instanceof Error ? error.message : String(error),
        nextAttemptAt: dead ? null : nextRetryAt(attemptCount),
      },
    });
  }
}

function nextRetryAt(attemptCount: number): Date {
  const delays = [60_000, 300_000, 1_800_000, 7_200_000];
  const delay = delays[Math.min(attemptCount - 1, delays.length - 1)] ?? 60_000;
  return new Date(Date.now() + delay);
}
