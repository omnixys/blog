import { ReportEventPublisher } from './report-event.publisher.js';

jest.mock('./domain-event-publisher.service.js', () => ({
  DomainEventPublisher: class DomainEventPublisher {},
}));

describe('ReportEventPublisher', () => {
  const events = { publish: jest.fn() };
  const publisher = new ReportEventPublisher(events as never);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('creates the versioned report.created contract', async () => {
    events.publish.mockResolvedValue({ eventId: 'event-1' });

    await publisher.publishReportCreated({
      reportId: 'report-1',
      organizationId: 'org-1',
      workspaceId: 'workspace-1',
      actorId: 'author-1',
      title: 'Block architecture',
      slug: 'block-architecture',
      status: 'DRAFT',
      visibility: 'PRIVATE',
    });

    expect(events.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'report.created',
        topic: 'omnixys.blog.report.created.v1',
        aggregateId: 'report-1',
        organizationId: 'org-1',
        workspaceId: 'workspace-1',
      }),
      undefined,
    );
  });
});
