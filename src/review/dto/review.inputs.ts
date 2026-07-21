import { Field, ID, InputType } from '@nestjs/graphql';

@InputType()
export class SubmitForReviewInput {
  @Field(() => ID)
  reportId!: string;

  @Field(() => ID, { nullable: true })
  workflowId?: string;
}

@InputType()
export class ReviewDecisionInput {
  @Field(() => ID)
  reviewRequestId!: string;

  @Field({ nullable: true })
  reason?: string;
}

@InputType()
export class CreateReviewCommentInput {
  @Field(() => ID)
  reviewRequestId!: string;

  @Field({ nullable: true })
  blockId?: string;

  @Field()
  content!: string;
}
