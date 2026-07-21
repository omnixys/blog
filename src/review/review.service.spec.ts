import { ReviewService } from './review.service.js';

jest.mock('../prisma/generated/client.js', () => ({ ReportStatus: { IN_REVIEW: 'IN_REVIEW' } }));
jest.mock('../prisma/prisma.service.js', () => ({ PrismaService: class PrismaService {} }));
jest.mock('../events/review-event.publisher.js', () => ({
  ReviewEventPublisher: class ReviewEventPublisher {},
}));

describe('ReviewService', () => {
  const tx = {
    reviewRequest: { create: jest.fn() },
    report: { update: jest.fn() },
  };
  const prisma = {
    author: { findUnique: jest.fn() },
    report: { findUnique: jest.fn() },
    reportVersion: { findFirst: jest.fn() },
    $transaction: jest.fn((callback: (client: typeof tx) => unknown) => callback(tx)),
  };
  const access = { canAccessWorkspace: jest.fn() };
  const events = { publishReviewRequested: jest.fn() };
  const service = new ReviewService(prisma as never, access as never, events as never);

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation((callback: (client: typeof tx) => unknown) =>
      callback(tx),
    );
    prisma.author.findUnique.mockResolvedValue({ id: 'author-1' });
    prisma.report.findUnique.mockResolvedValue({
      id: 'report-1',
      authorId: 'author-1',
      organizationId: 'org-1',
      workspaceId: 'workspace-1',
    });
    prisma.reportVersion.findFirst.mockResolvedValue({ id: 'version-1' });
    tx.reviewRequest.create.mockResolvedValue({ id: 'review-1' });
  });

  it('submits the latest report version for review', async () => {
    await service.submitForReview('user-1', { reportId: 'report-1' });

    expect(tx.reviewRequest.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        reportId: 'report-1',
        reportVersionId: 'version-1',
        organizationId: 'org-1',
        workspaceId: 'workspace-1',
      }),
    });
    expect(events.publishReviewRequested).toHaveBeenCalled();
  });
});
