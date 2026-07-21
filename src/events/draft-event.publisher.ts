import { Injectable } from '@nestjs/common';
import { BlogTopics } from './domain-event.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';

@Injectable()
export class DraftEventPublisher {
  constructor(private readonly events: DomainEventPublisher) {}

  publishDraftCreated(payload: {
    reportId: string;
    organizationId: string;
    workspaceId: string;
    actorId: string;
  }) {
    return this.events.publish({
      eventType: 'draft.created',
      topic: BlogTopics.draftCreated,
      aggregateType: 'Report',
      aggregateId: payload.reportId,
      organizationId: payload.organizationId,
      workspaceId: payload.workspaceId,
      actorId: payload.actorId,
      payload: { reportId: payload.reportId },
    });
  }

  publishDraftUpdated(payload: Parameters<DraftEventPublisher['publishDraftCreated']>[0]) {
    return this.events.publish({
      eventType: 'draft.updated',
      topic: BlogTopics.draftUpdated,
      aggregateType: 'Report',
      aggregateId: payload.reportId,
      organizationId: payload.organizationId,
      workspaceId: payload.workspaceId,
      actorId: payload.actorId,
      payload: { reportId: payload.reportId },
    });
  }
}
