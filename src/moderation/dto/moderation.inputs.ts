import { Field, ID, InputType } from '@nestjs/graphql';

@InputType()
export class FlagContentInput {
  @Field(() => ID, { nullable: true })
  reportId?: string;

  @Field(() => ID, { nullable: true })
  commentId?: string;

  @Field()
  reason!: string;
}

@InputType()
export class ResolveContentFlagInput {
  @Field(() => ID)
  flagId!: string;

  @Field()
  resolution!: string;

  @Field({ defaultValue: false })
  dismiss!: boolean;
}
