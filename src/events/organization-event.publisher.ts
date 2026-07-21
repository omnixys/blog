import { Injectable } from '@nestjs/common';
import type { Prisma } from '../prisma/generated/client.js';
import { BlogTopics } from './domain-event.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';

@Injectable()
export class OrganizationEventPublisher {
  constructor(private readonly events: DomainEventPublisher) {}

  publishOrganizationCreated(
    data: {
      organizationId: string;
      actorId: string;
      name: string;
      slug: string;
    },
    transaction?: Prisma.TransactionClient,
  ) {
    return this.events.publish(
      {
        eventType: 'organization.created',
        topic: BlogTopics.organizationCreated,
        aggregateType: 'Organization',
        aggregateId: data.organizationId,
        organizationId: data.organizationId,
        workspaceId: 'organization-root',
        actorId: data.actorId,
        payload: { organizationId: data.organizationId, name: data.name, slug: data.slug },
      },
      transaction,
    );
  }

  publishWorkspaceCreated(
    data: {
      organizationId: string;
      workspaceId: string;
      actorId: string;
      name: string;
      slug: string;
    },
    transaction?: Prisma.TransactionClient,
  ) {
    return this.events.publish(
      {
        eventType: 'workspace.created',
        topic: BlogTopics.workspaceCreated,
        aggregateType: 'Workspace',
        aggregateId: data.workspaceId,
        organizationId: data.organizationId,
        workspaceId: data.workspaceId,
        actorId: data.actorId,
        payload: { workspaceId: data.workspaceId, name: data.name, slug: data.slug },
      },
      transaction,
    );
  }
}
