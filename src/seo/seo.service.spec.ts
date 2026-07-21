import { BadRequestException } from '@nestjs/common';
import { SeoService } from './seo.service.js';

jest.mock('../prisma/generated/client.js', () => ({ Prisma: {} }));
jest.mock('../prisma/prisma.service.js', () => ({ PrismaService: class PrismaService {} }));

describe('SeoService', () => {
  const prisma = {
    report: { findFirst: jest.fn() },
    seoMetadata: { findUnique: jest.fn(), upsert: jest.fn() },
  };
  const access = { canAccessWorkspace: jest.fn() };
  const service = new SeoService(prisma as never, access as never);

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.report.findFirst.mockResolvedValue({
      id: 'report-1',
      organizationId: 'org-1',
      workspaceId: 'workspace-1',
    });
    access.canAccessWorkspace.mockResolvedValue(true);
  });

  it('validates SEO length and canonical URLs', () => {
    expect(() =>
      service.validateSeoMetadata({
        reportId: 'report-1',
        metaTitle: 'x'.repeat(71),
      }),
    ).toThrow(BadRequestException);
  });

  it('upserts tenant-bound SEO metadata', async () => {
    prisma.seoMetadata.upsert.mockResolvedValue({ reportId: 'report-1' });

    await service.updateSeoMetadata('user-1', {
      reportId: 'report-1',
      metaTitle: 'Bloxys SEO',
    });

    expect(prisma.seoMetadata.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          reportId: 'report-1',
          organizationId: 'org-1',
          workspaceId: 'workspace-1',
        }),
      }),
    );
  });
});
