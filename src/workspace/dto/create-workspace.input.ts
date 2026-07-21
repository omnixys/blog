import { Field, ID, InputType } from '@nestjs/graphql';

@InputType()
export class CreateWorkspaceInput {
  @Field(() => ID)
  organizationId!: string;

  @Field()
  name!: string;

  @Field()
  slug!: string;
}
