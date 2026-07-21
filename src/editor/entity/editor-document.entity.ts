import { Field, Int, ObjectType } from '@nestjs/graphql';
import { JsonScalar } from '../../core/scalars/json.scalar.js';

@ObjectType()
export class EditorDocumentEntity {
  @Field(() => Int)
  schemaVersion!: number;

  @Field()
  documentId!: string;

  @Field(() => JsonScalar)
  blocks!: JsonScalar;

  @Field(() => JsonScalar, { nullable: true })
  metadata?: JsonScalar;
}
