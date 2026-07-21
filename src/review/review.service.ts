import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ReviewEventPublisher } from '../events/review-event.publisher.js';
import { ReportStatus } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantAccessService } from '../tenant/tenant-access.service.js';
import type { CreateReviewCommentInput, SubmitForReviewInput } from './dto/review.inputs.js';

@Injectable()
export class ReviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantAccess: TenantAccessService,
    private readonly reviewEvents: ReviewEventPublisher,
  ) {}

  async submitForReview(userId: string, input: SubmitForReviewInput) {
    const author = await this.prisma.author.findUnique({ where: { userId } });
    const report = await this.prisma.report.findUnique({ where: { id: input.reportId } });
    if (!author || !report?.organizationId || !report.workspaceId) {
      throw new NotFoundException('Tenant report not found.');
    }
    if (report.authorId !== author.id) {
      throw new ForbiddenException('Only the report author can submit it for review.');
    }
    const organizationId = report.organizationId;
    const workspaceId = report.workspaceId;

    const version = await this.prisma.reportVersion.findFirst({
      where: { reportId: report.id },
      orderBy: { versionNumber: 'desc' },
    });

    return this.prisma.$transaction(async (tx) => {
      const request = await tx.reviewRequest.create({
        data: {
          organizationId,
          workspaceId,
          reportId: report.id,
          reportVersionId: version?.id,
          workflowId: input.workflowId,
          submittedBy: author.id,
        },
      });
      await tx.report.update({
        where: { id: report.id },
        data: { status: ReportStatus.IN_REVIEW },
      });
      await this.reviewEvents.publishReviewRequested({
        reviewRequestId: request.id,
        reportId: report.id,
        organizationId,
        workspaceId,
        actorId: author.id,
      });
      return request;
    });
  }

  async getReviewRequest(userId: string, reportId: string) {
    const report = await this.requireAccessibleReport(userId, reportId);
    return this.prisma.reviewRequest.findFirst({
      where: { reportId: report.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReviewComments(userId: string, reviewRequestId: string) {
    const request = await this.requireAccessibleRequest(userId, reviewRequestId);
    return this.prisma.reviewComment.findMany({
      where: { reviewRequestId: request.id },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createReviewComment(userId: string, input: CreateReviewCommentInput) {
    const request = await this.requireAccessibleRequest(userId, input.reviewRequestId);
    const author = await this.prisma.author.findUnique({ where: { userId } });
    if (!author) {
      throw new NotFoundException('Author profile not found.');
    }
    return this.prisma.reviewComment.create({
      data: {
        reviewRequestId: request.id,
        authorId: author.id,
        blockId: input.blockId,
        content: input.content,
      },
    });
  }

  private async requireAccessibleReport(userId: string, reportId: string) {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (
      !report?.workspaceId ||
      !(await this.tenantAccess.canAccessWorkspace(userId, report.workspaceId))
    ) {
      throw new NotFoundException('Tenant report not found.');
    }
    return report;
  }

  private async requireAccessibleRequest(userId: string, reviewRequestId: string) {
    const request = await this.prisma.reviewRequest.findUnique({ where: { id: reviewRequestId } });
    if (!request || !(await this.tenantAccess.canAccessWorkspace(userId, request.workspaceId))) {
      throw new NotFoundException('Review request not found.');
    }
    return request;
  }
}
