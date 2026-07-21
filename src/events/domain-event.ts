export interface DomainEvent<TPayload extends Record<string, unknown> = Record<string, unknown>> {
  eventId: string;
  eventType: string;
  eventVersion: number;
  occurredAt: string;
  producer: string;
  aggregateType: string;
  aggregateId: string;
  aggregateVersion: number;
  organizationId: string;
  workspaceId: string;
  actorId?: string;
  correlationId?: string;
  causationId?: string;
  payload: TPayload;
}

export interface CreateDomainEvent<TPayload extends Record<string, unknown>> {
  eventType: string;
  topic: string;
  aggregateType: string;
  aggregateId: string;
  aggregateVersion?: number;
  organizationId: string;
  workspaceId: string;
  actorId?: string;
  correlationId?: string;
  causationId?: string;
  payload: TPayload;
}

export const BlogTopics = {
  reportCreated: 'omnixys.blog.report.created.v1',
  reportUpdated: 'omnixys.blog.report.updated.v1',
  reportPublished: 'omnixys.blog.report.published.v1',
  reportArchived: 'omnixys.blog.report.archived.v1',
  draftCreated: 'omnixys.blog.draft.created.v1',
  draftUpdated: 'omnixys.blog.draft.updated.v1',
  reviewRequested: 'omnixys.blog.review.requested.v1',
  reviewApproved: 'omnixys.blog.review.approved.v1',
  reviewRejected: 'omnixys.blog.review.rejected.v1',
  mediaUploaded: 'omnixys.blog.media.uploaded.v1',
  mediaDeleted: 'omnixys.blog.media.deleted.v1',
  commentCreated: 'omnixys.blog.comment.created.v1',
  commentUpdated: 'omnixys.blog.comment.updated.v1',
  commentDeleted: 'omnixys.blog.comment.deleted.v1',
  organizationCreated: 'omnixys.blog.organization.created.v1',
  workspaceCreated: 'omnixys.blog.workspace.created.v1',
  authorCreated: 'omnixys.blog.author.created.v1',
} as const;
