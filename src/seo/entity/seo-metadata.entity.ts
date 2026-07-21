import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { JsonScalar } from '../../core/scalars/json.scalar.js';

@ObjectType()
export class SeoMetadataEntity {
  @Field(() => ID)
  reportId!: string;

  @Field(() => ID)
  organizationId!: string;

  @Field(() => ID)
  workspaceId!: string;

  @Field({ nullable: true })
  metaTitle?: string | null;

  @Field({ nullable: true })
  metaDescription?: string | null;

  @Field({ nullable: true })
  canonicalUrl?: string | null;

  @Field({ nullable: true })
  openGraphTitle?: string | null;

  @Field({ nullable: true })
  openGraphDescription?: string | null;

  @Field({ nullable: true })
  openGraphImageUrl?: string | null;

  @Field({ nullable: true })
  twitterCard?: string | null;

  @Field({ nullable: true })
  twitterTitle?: string | null;

  @Field({ nullable: true })
  twitterDescription?: string | null;

  @Field({ nullable: true })
  twitterImageUrl?: string | null;

  @Field(() => JsonScalar, { nullable: true })
  structuredDataOverride?: JsonScalar | null;

  @Field()
  robotsIndex!: boolean;

  @Field()
  robotsFollow!: boolean;

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;

  @Field(() => GraphQLISODateTime)
  updatedAt!: Date;
}
