import { Injectable } from '@nestjs/common';
import { BlogTopics } from './domain-event.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';

@Injectable()
export class AuthorEventPublisher {
  constructor(private readonly events: DomainEventPublisher) {}

  publishAuthorCreated(data: {
    authorId: string;
    organizationId: string;
    workspaceId: string;
    actorId: string;
  }) {
    return this.events.publish({
      eventType: 'author.created',
      topic: BlogTopics.authorCreated,
      aggregateType: 'Author',
      aggregateId: data.authorId,
      organizationId: data.organizationId,
      workspaceId: data.workspaceId,
      actorId: data.actorId,
      payload: { authorId: data.authorId },
    });
  }
}
