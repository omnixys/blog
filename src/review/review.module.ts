import { Module } from '@nestjs/common';
import { ApprovalService } from './approval.service.js';
import { ReviewResolver } from './review.resolver.js';
import { ReviewService } from './review.service.js';

@Module({
  providers: [ReviewService, ApprovalService, ReviewResolver],
  exports: [ReviewService, ApprovalService],
})
export class ReviewModule {}
