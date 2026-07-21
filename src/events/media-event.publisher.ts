import { Injectable } from '@nestjs/common';
import { BlogTopics } from './domain-event.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';

type MediaEventData = {
  mediaAssetId: string;
  organizationId: string;
  workspaceId: string;
  actorId: string;
};

@Injectable()
export class MediaEventPublisher {
  constructor(private readonly events: DomainEventPublisher) {}

  publishMediaUploaded(data: MediaEventData) {
    return this.publish('media.uploaded', BlogTopics.mediaUploaded, data);
  }

  publishMediaDeleted(data: MediaEventData) {
    return this.publish('media.deleted', BlogTopics.mediaDeleted, data);
  }

  private publish(eventType: string, topic: string, data: MediaEventData) {
    return this.events.publish({
      eventType,
      topic,
      aggregateType: 'MediaAsset',
      aggregateId: data.mediaAssetId,
      organizationId: data.organizationId,
      workspaceId: data.workspaceId,
      actorId: data.actorId,
      payload: { mediaAssetId: data.mediaAssetId },
    });
  }
}
