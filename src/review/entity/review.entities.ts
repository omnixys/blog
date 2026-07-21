import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { ReviewDecision, ReviewRequestStatus } from '../../prisma/generated/client.js';

@ObjectType()
export class ReviewRequestEntity {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  reportId!: string;

  @Field(() => ID, { nullable: true })
  reportVersionId?: string | null;

  @Field(() => ReviewRequestStatus)
  status!: ReviewRequestStatus;

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;
}

@ObjectType()
export class ReportReviewEntity {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  reviewRequestId!: string;

  @Field(() => ReviewDecision)
  decision!: ReviewDecision;

  @Field({ nullable: true })
  reason?: string | null;
}

@ObjectType()
export class ReviewCommentEntity {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  reviewRequestId!: string;

  @Field({ nullable: true })
  blockId?: string | null;

  @Field()
  content!: string;

  @Field()
  resolved!: boolean;
}
