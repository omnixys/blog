import { Global, Module } from '@nestjs/common';
import { OutboxModule } from '../outbox/outbox.module.js';
import { AuthorEventPublisher } from './author-event.publisher.js';
import { CommentEventPublisher } from './comment-event.publisher.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';
import { DraftEventPublisher } from './draft-event.publisher.js';
import { EventContractRegistry } from './event-contract-registry.js';
import { MediaEventPublisher } from './media-event.publisher.js';
import { OrganizationEventPublisher } from './organization-event.publisher.js';
import { ProcessedEventService } from './processed-event.service.js';
import { ReportEventPublisher } from './report-event.publisher.js';
import { ReviewEventPublisher } from './review-event.publisher.js';

const publishers = [
  DomainEventPublisher,
  ReportEventPublisher,
  DraftEventPublisher,
  ReviewEventPublisher,
  MediaEventPublisher,
  CommentEventPublisher,
  OrganizationEventPublisher,
  AuthorEventPublisher,
];

@Global()
@Module({
  imports: [OutboxModule],
  providers: [EventContractRegistry, ProcessedEventService, ...publishers],
  exports: [EventContractRegistry, ProcessedEventService, ...publishers],
})
export class EventsModule {}
