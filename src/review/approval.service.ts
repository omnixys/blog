import { Injectable, NotFoundException } from '@nestjs/common';
import { ReviewEventPublisher } from '../events/review-event.publisher.js';
import {
  ReportStatus,
  ReviewDecision,
  ReviewRequestStatus,
  WorkspaceRole,
} from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantAccessService } from '../tenant/tenant-access.service.js';
import type { ReviewDecisionInput } from './dto/review.inputs.js';

@Injectable()
export class ApprovalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantAccess: TenantAccessService,
    private readonly reviewEvents: ReviewEventPublisher,
  ) {}

  approveReview(userId: string, input: ReviewDecisionInput) {
    return this.decide(userId, input, ReviewDecision.APPROVED);
  }

  rejectReview(userId: string, input: ReviewDecisionInput) {
    return this.decide(userId, input, ReviewDecision.REJECTED);
  }

  async evaluateWorkflow(reviewRequestId: string): Promise<ReviewRequestStatus> {
    const request = await this.prisma.reviewRequest.findUnique({
      where: { id: reviewRequestId },
      include: { reviews: true },
    });
    if (!request) {
      throw new NotFoundException('Review request not found.');
    }
    if (request.reviews.some((review) => review.decision === ReviewDecision.REJECTED)) {
      return ReviewRequestStatus.REJECTED;
    }
    return request.reviews.some((review) => review.decision === ReviewDecision.APPROVED)
      ? ReviewRequestStatus.APPROVED
      : ReviewRequestStatus.PENDING;
  }

  private async decide(userId: string, input: ReviewDecisionInput, decision: ReviewDecision) {
    const request = await this.prisma.reviewRequest.findUnique({
      where: { id: input.reviewRequestId },
    });
    const author = await this.prisma.author.findUnique({ where: { userId } });
    if (!request || !author) {
      throw new NotFoundException('Review request or reviewer not found.');
    }
    await this.tenantAccess.requireRole(userId, { workspaceId: request.workspaceId }, [
      WorkspaceRole.ADMIN,
      WorkspaceRole.REVIEWER,
      WorkspaceRole.MODERATOR,
    ]);

    const status =
      decision === ReviewDecision.APPROVED
        ? ReviewRequestStatus.APPROVED
        : ReviewRequestStatus.REJECTED;

    return this.prisma.$transaction(async (tx) => {
      const review = await tx.reportReview.create({
        data: {
          reviewRequestId: request.id,
          reviewerId: author.id,
          decision,
          reason: input.reason,
        },
      });
      await tx.reviewRequest.update({ where: { id: request.id }, data: { status } });
      await tx.report.update({
        where: { id: request.reportId },
        data: { status: ReportStatus.DRAFT },
      });
      const eventData = {
        reviewRequestId: request.id,
        reportId: request.reportId,
        organizationId: request.organizationId,
        workspaceId: request.workspaceId,
        actorId: author.id,
      };
      if (decision === ReviewDecision.APPROVED) {
        await this.reviewEvents.publishReviewApproved(eventData);
      } else {
        await this.reviewEvents.publishReviewRejected(eventData);
      }
      return review;
    });
  }
}
