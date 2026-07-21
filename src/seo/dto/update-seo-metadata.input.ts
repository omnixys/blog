import { Field, ID, InputType } from '@nestjs/graphql';
import { JsonScalar } from '../../core/scalars/json.scalar.js';

@InputType()
export class UpdateSeoMetadataInput {
  @Field(() => ID)
  reportId!: string;

  @Field({ nullable: true })
  metaTitle?: string;

  @Field({ nullable: true })
  metaDescription?: string;

  @Field({ nullable: true })
  canonicalUrl?: string;

  @Field({ nullable: true })
  openGraphTitle?: string;

  @Field({ nullable: true })
  openGraphDescription?: string;

  @Field({ nullable: true })
  openGraphImageUrl?: string;

  @Field({ nullable: true })
  twitterCard?: string;

  @Field({ nullable: true })
  twitterTitle?: string;

  @Field({ nullable: true })
  twitterDescription?: string;

  @Field({ nullable: true })
  twitterImageUrl?: string;

  @Field(() => JsonScalar, { nullable: true })
  structuredDataOverride?: JsonScalar;

  @Field({ nullable: true })
  robotsIndex?: boolean;

  @Field({ nullable: true })
  robotsFollow?: boolean;
}
