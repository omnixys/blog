import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { ContentFlagStatus } from '../../prisma/generated/client.js';

@ObjectType()
export class ContentFlagEntity {
  @Field(() => ID)
  id!: string;

  @Field(() => ID, { nullable: true })
  reportId?: string | null;

  @Field(() => ID, { nullable: true })
  commentId?: string | null;

  @Field()
  reason!: string;

  @Field(() => ContentFlagStatus)
  status!: ContentFlagStatus;

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;
}
