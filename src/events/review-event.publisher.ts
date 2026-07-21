import { Injectable } from '@nestjs/common';
import { BlogTopics } from './domain-event.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';

type ReviewEventData = {
  reviewRequestId: string;
  reportId: string;
  organizationId: string;
  workspaceId: string;
  actorId: string;
};

@Injectable()
export class ReviewEventPublisher {
  constructor(private readonly events: DomainEventPublisher) {}

  publishReviewRequested(data: ReviewEventData) {
    return this.publish('review.requested', BlogTopics.reviewRequested, data);
  }

  publishReviewApproved(data: ReviewEventData) {
    return this.publish('review.approved', BlogTopics.reviewApproved, data);
  }

  publishReviewRejected(data: ReviewEventData) {
    return this.publish('review.rejected', BlogTopics.reviewRejected, data);
  }

  private publish(eventType: string, topic: string, data: ReviewEventData) {
    return this.events.publish({
      eventType,
      topic,
      aggregateType: 'ReviewRequest',
      aggregateId: data.reviewRequestId,
      organizationId: data.organizationId,
      workspaceId: data.workspaceId,
      actorId: data.actorId,
      payload: { reviewRequestId: data.reviewRequestId, reportId: data.reportId },
    });
  }
}
