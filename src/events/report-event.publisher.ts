import { Injectable } from '@nestjs/common';
import type { Prisma } from '../prisma/generated/client.js';
import { BlogTopics } from './domain-event.js';
import { DomainEventPublisher } from './domain-event-publisher.service.js';

export interface ReportEventData {
  reportId: string;
  organizationId: string;
  workspaceId: string;
  actorId: string;
  title: string;
  slug: string;
  status: string;
  visibility: string;
  aggregateVersion?: number;
}

@Injectable()
export class ReportEventPublisher {
  constructor(private readonly events: DomainEventPublisher) {}

  publishReportCreated(data: ReportEventData, transaction?: Prisma.TransactionClient) {
    return this.publish('report.created', BlogTopics.reportCreated, data, transaction);
  }

  publishReportUpdated(data: ReportEventData, transaction?: Prisma.TransactionClient) {
    return this.publish('report.updated', BlogTopics.reportUpdated, data, transaction);
  }

  publishReportPublished(data: ReportEventData, transaction?: Prisma.TransactionClient) {
    return this.publish('report.published', BlogTopics.reportPublished, data, transaction);
  }

  publishReportArchived(data: ReportEventData, transaction?: Prisma.TransactionClient) {
    return this.publish('report.archived', BlogTopics.reportArchived, data, transaction);
  }

  private publish(
    eventType: string,
    topic: string,
    data: ReportEventData,
    transaction?: Prisma.TransactionClient,
  ) {
    return this.events.publish(
      {
        eventType,
        topic,
        aggregateType: 'Report',
        aggregateId: data.reportId,
        aggregateVersion: data.aggregateVersion,
        organizationId: data.organizationId,
        workspaceId: data.workspaceId,
        actorId: data.actorId,
        payload: {
          reportId: data.reportId,
          title: data.title,
          slug: data.slug,
          status: data.status,
          visibility: data.visibility,
        },
      },
      transaction,
    );
  }
}
