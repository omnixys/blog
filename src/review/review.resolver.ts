import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, type CurrentUserData } from '../auth/decorators/current-user.decorator.js';
import { CookieAuthGuard } from '../auth/guards/cookie-auth.guard.js';
import { ApprovalService } from './approval.service.js';
import {
  CreateReviewCommentInput,
  ReviewDecisionInput,
  SubmitForReviewInput,
} from './dto/review.inputs.js';
import {
  ReportReviewEntity,
  ReviewCommentEntity,
  ReviewRequestEntity,
} from './entity/review.entities.js';
import { ReviewService } from './review.service.js';

@Resolver(() => ReviewRequestEntity)
@UseGuards(CookieAuthGuard)
export class ReviewResolver {
  constructor(
    private readonly reviews: ReviewService,
    private readonly approvals: ApprovalService,
  ) {}

  @Mutation(() => ReviewRequestEntity)
  submitForReview(
    @CurrentUser() user: CurrentUserData,
    @Args('input') input: SubmitForReviewInput,
  ) {
    return this.reviews.submitForReview(user.id, input);
  }

  @Query(() => ReviewRequestEntity, { nullable: true })
  getReviewRequest(
    @CurrentUser() user: CurrentUserData,
    @Args('reportId', { type: () => ID }) reportId: string,
  ) {
    return this.reviews.getReviewRequest(user.id, reportId);
  }

  @Query(() => [ReviewCommentEntity])
  getReviewComments(
    @CurrentUser() user: CurrentUserData,
    @Args('reviewRequestId', { type: () => ID }) reviewRequestId: string,
  ) {
    return this.reviews.getReviewComments(user.id, reviewRequestId);
  }

  @Mutation(() => ReviewCommentEntity)
  createReviewComment(
    @CurrentUser() user: CurrentUserData,
    @Args('input') input: CreateReviewCommentInput,
  ) {
    return this.reviews.createReviewComment(user.id, input);
  }

  @Mutation(() => ReportReviewEntity)
  approveReview(@CurrentUser() user: CurrentUserData, @Args('input') input: ReviewDecisionInput) {
    return this.approvals.approveReview(user.id, input);
  }

  @Mutation(() => ReportReviewEntity)
  rejectReview(@CurrentUser() user: CurrentUserData, @Args('input') input: ReviewDecisionInput) {
    return this.approvals.rejectReview(user.id, input);
  }
}
