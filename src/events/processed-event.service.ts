import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ProcessedEventService {
  constructor(private readonly prisma: PrismaService) {}

  async wasProcessed(eventId: string, consumerName: string): Promise<boolean> {
    return (
      (await this.prisma.processedEvent.findUnique({
        where: { eventId_consumerName: { eventId, consumerName } },
      })) !== null
    );
  }

  async markProcessed(
    eventId: string,
    consumerName: string,
    organizationId: string,
    workspaceId: string,
  ) {
    return this.prisma.processedEvent.upsert({
      where: { eventId_consumerName: { eventId, consumerName } },
      update: {},
      create: { eventId, consumerName, organizationId, workspaceId },
    });
  }
}
