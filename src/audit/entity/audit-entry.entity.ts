import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { JsonScalar } from '../../core/scalars/json.scalar.js';

@ObjectType()
export class AuditEntryEntity {
  @Field(() => ID)
  id!: string;

  @Field()
  action!: string;

  @Field()
  aggregateType!: string;

  @Field()
  aggregateId!: string;

  @Field(() => JsonScalar, { nullable: true })
  metadata?: JsonScalar | null;

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;
}
