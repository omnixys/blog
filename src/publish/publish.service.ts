import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ReportEventPublisher } from '../events/report-event.publisher.js';
import { ReportStatus } from '../prisma/generated/client.ts';
import { PrismaService } from '../prisma/prisma.service.ts';
import { TenantContextService } from '../tenant/tenant-context.service.js';
import { PublishReportInput } from './dto/publish-report.input.js';
import { ScheduleReportInput } from './dto/schedule-report.input.js';

@Injectable()
export class PublishService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
    private readonly reportEvents: ReportEventPublisher,
  ) {}

  async publishReport(userId: string, input: PublishReportInput) {
    const report = await this.prisma.report.findUnique({
      where: { id: input.reportId },
      include: { author: true },
    });

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    if (report.author.userId !== userId) {
      throw new ForbiddenException('You can publish only your own reports.');
    }
    if (!report.organizationId || !report.workspaceId) {
      throw new ForbiddenException('Tenantless reports must be migrated before publishing.');
    }
    await this.tenantContext.requireWorkspaceAccess(userId, report.workspaceId);
    const organizationId = report.organizationId;
    const workspaceId = report.workspaceId;

    return this.prisma.$transaction(async (tx) => {
      const published = await tx.report.update({
        where: { id: input.reportId },
        data: {
          status: ReportStatus.PUBLISHED,
          visibility: input.visibility ?? report.visibility,
          publishedAt: new Date(),
          scheduledAt: null,
        },
        include: {
          author: true,
          category: true,
          tags: { include: { tag: true } },
        },
      });
      await this.reportEvents.publishReportPublished(
        {
          reportId: published.id,
          organizationId,
          workspaceId,
          actorId: report.authorId,
          title: published.title,
          slug: published.slug,
          status: published.status,
          visibility: published.visibility,
        },
        tx,
      );
      return published;
    });
  }

  async scheduleReport(userId: string, input: ScheduleReportInput) {
    const report = await this.prisma.report.findUnique({
      where: { id: input.reportId },
      include: { author: true },
    });

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    if (report.author.userId !== userId) {
      throw new ForbiddenException('You can schedule only your own reports.');
    }
    if (!report.workspaceId) {
      throw new ForbiddenException('Tenantless reports must be migrated before scheduling.');
    }
    await this.tenantContext.requireWorkspaceAccess(userId, report.workspaceId);

    return this.prisma.report.update({
      where: { id: input.reportId },
      data: {
        status: ReportStatus.SCHEDULED,
        scheduledAt: input.scheduledAt,
        visibility: input.visibility ?? report.visibility,
      },
      include: {
        author: true,
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }
}
