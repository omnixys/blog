import { Injectable } from '@nestjs/common';
import { BlogTopics } from './domain-event.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';

type CommentEventData = {
  commentId: string;
  reportId: string;
  organizationId: string;
  workspaceId: string;
  actorId: string;
};

@Injectable()
export class CommentEventPublisher {
  constructor(private readonly events: DomainEventPublisher) {}

  publishCommentCreated(data: CommentEventData) {
    return this.publish('comment.created', BlogTopics.commentCreated, data);
  }

  publishCommentUpdated(data: CommentEventData) {
    return this.publish('comment.updated', BlogTopics.commentUpdated, data);
  }

  publishCommentDeleted(data: CommentEventData) {
    return this.publish('comment.deleted', BlogTopics.commentDeleted, data);
  }

  private publish(eventType: string, topic: string, data: CommentEventData) {
    return this.events.publish({
      eventType,
      topic,
      aggregateType: 'Comment',
      aggregateId: data.commentId,
      organizationId: data.organizationId,
      workspaceId: data.workspaceId,
      actorId: data.actorId,
      payload: { commentId: data.commentId, reportId: data.reportId },
    });
  }
}
