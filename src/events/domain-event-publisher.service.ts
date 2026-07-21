import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { OutboxService } from '../outbox/outbox.service.js';
import type { Prisma } from '../prisma/generated/client.js';
import type { CreateDomainEvent, DomainEvent } from './domain-event.js';
import { EventContractRegistry } from './event-contract-registry.js';

@Injectable()
export class DomainEventPublisher {
  constructor(
    private readonly outbox: OutboxService,
    private readonly contracts: EventContractRegistry,
  ) {}

  async publish<TPayload extends Record<string, unknown>>(
    input: CreateDomainEvent<TPayload>,
    transaction?: Prisma.TransactionClient,
  ): Promise<DomainEvent<TPayload>> {
    const event: DomainEvent<TPayload> = {
      eventId: randomUUID(),
      eventType: input.eventType,
      eventVersion: 1,
      occurredAt: new Date().toISOString(),
      producer: 'omnixys-blog-service',
      aggregateType: input.aggregateType,
      aggregateId: input.aggregateId,
      aggregateVersion: input.aggregateVersion ?? 1,
      organizationId: input.organizationId,
      workspaceId: input.workspaceId,
      ...(input.actorId ? { actorId: input.actorId } : {}),
      ...(input.correlationId ? { correlationId: input.correlationId } : {}),
      ...(input.causationId ? { causationId: input.causationId } : {}),
      payload: input.payload,
    };

    this.contracts.validate(input.topic, event);
    await this.outbox.enqueue(input.topic, event, transaction);
    return event;
  }
}
