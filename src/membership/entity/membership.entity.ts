import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import {
  MembershipStatus,
  OrganizationRole,
  WorkspaceRole,
} from '../../prisma/generated/client.js';

@ObjectType()
export class MembershipEntity {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  organizationId!: string;

  @Field(() => ID, { nullable: true })
  workspaceId?: string | null;

  @Field(() => ID, { nullable: true })
  teamId?: string | null;

  @Field(() => ID)
  authorId!: string;

  @Field(() => OrganizationRole)
  organizationRole!: OrganizationRole;

  @Field(() => WorkspaceRole, { nullable: true })
  workspaceRole?: WorkspaceRole | null;

  @Field(() => MembershipStatus)
  status!: MembershipStatus;

  @Field(() => GraphQLISODateTime, { nullable: true })
  joinedAt?: Date | null;
}
