import { OutboxService } from './outbox.service.js';

jest.mock('../prisma/generated/client.js', () => ({
  OutboxStatus: {
    PENDING: 'PENDING',
    PROCESSING: 'PROCESSING',
    PUBLISHED: 'PUBLISHED',
    FAILED: 'FAILED',
    DEAD: 'DEAD',
  },
  Prisma: {},
}));
jest.mock('../prisma/prisma.service.js', () => ({ PrismaService: class PrismaService {} }));

describe('OutboxService', () => {
  const prisma = {
    outboxEvent: {
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
  };
  const service = new OutboxService(prisma as never);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('enqueues the complete domain event before Kafka publication', async () => {
    prisma.outboxEvent.create.mockResolvedValue({ id: 'outbox-1' });
    const event = {
      eventId: 'event-1',
      eventType: 'report.created',
      eventVersion: 1,
      occurredAt: new Date().toISOString(),
      producer: 'omnixys-blog-service',
      aggregateType: 'Report',
      aggregateId: 'report-1',
      aggregateVersion: 1,
      organizationId: 'org-1',
      workspaceId: 'workspace-1',
      payload: { reportId: 'report-1' },
    };

    await service.enqueue('omnixys.blog.report.created.v1', event);

    expect(prisma.outboxEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        eventId: 'event-1',
        topic: 'omnixys.blog.report.created.v1',
      }),
    });
  });

  it('marks exhausted retries as dead', async () => {
    await service.markFailed('outbox-1', new Error('Kafka unavailable'), 5, 5);

    expect(prisma.outboxEvent.update).toHaveBeenCalledWith({
      where: { id: 'outbox-1' },
      data: expect.objectContaining({
        status: 'DEAD',
        attemptCount: 5,
        lastError: 'Kafka unavailable',
      }),
    });
  });
});
