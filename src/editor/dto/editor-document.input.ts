import { Field, InputType, Int } from '@nestjs/graphql';
import { JsonScalar } from '../../core/scalars/json.scalar.js';

@InputType()
export class EditorDocumentInput {
  @Field(() => Int)
  schemaVersion!: number;

  @Field()
  documentId!: string;

  @Field(() => JsonScalar)
  blocks!: JsonScalar;

  @Field(() => JsonScalar, { nullable: true })
  metadata?: JsonScalar;
}
