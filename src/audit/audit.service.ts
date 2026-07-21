import { Injectable } from '@nestjs/common';
import { Prisma } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export interface CreateAuditEntry {
  organizationId: string;
  workspaceId: string;
  actorId?: string;
  action: string;
  aggregateType: string;
  aggregateId: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  createAuditEntry(input: CreateAuditEntry, transaction?: Prisma.TransactionClient) {
    const client = transaction ?? this.prisma;
    return client.auditEntry.create({
      data: {
        ...input,
        metadata: input.metadata as Prisma.InputJsonValue,
      },
    });
  }

  getAuditTrail(
    organizationId: string,
    workspaceId: string,
    aggregateType: string,
    aggregateId: string,
  ) {
    return this.prisma.auditEntry.findMany({
      where: { organizationId, workspaceId, aggregateType, aggregateId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
