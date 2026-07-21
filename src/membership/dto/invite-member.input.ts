import { Field, ID, InputType } from '@nestjs/graphql';
import { OrganizationRole, WorkspaceRole } from '../../prisma/generated/client.js';

@InputType()
export class InviteMemberInput {
  @Field(() => ID)
  organizationId!: string;

  @Field(() => ID, { nullable: true })
  workspaceId?: string;

  @Field(() => ID, { nullable: true })
  teamId?: string;

  @Field()
  userId!: string;

  @Field(() => OrganizationRole, { defaultValue: OrganizationRole.MEMBER })
  organizationRole!: OrganizationRole;

  @Field(() => WorkspaceRole, { nullable: true })
  workspaceRole?: WorkspaceRole;
}

@InputType()
export class ChangeMembershipRoleInput {
  @Field(() => ID)
  membershipId!: string;

  @Field(() => OrganizationRole, { nullable: true })
  organizationRole?: OrganizationRole;

  @Field(() => WorkspaceRole, { nullable: true })
  workspaceRole?: WorkspaceRole;
}
