import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, type CurrentUserData } from '../auth/decorators/current-user.decorator.js';
import { CookieAuthGuard } from '../auth/guards/cookie-auth.guard.js';
import { ChangeMembershipRoleInput, InviteMemberInput } from './dto/invite-member.input.js';
import { MembershipEntity } from './entity/membership.entity.js';
import { MembershipService } from './membership.service.js';

@Resolver(() => MembershipEntity)
@UseGuards(CookieAuthGuard)
export class MembershipResolver {
  constructor(private readonly membershipService: MembershipService) {}

  @Mutation(() => MembershipEntity)
  inviteMember(@CurrentUser() user: CurrentUserData, @Args('input') input: InviteMemberInput) {
    return this.membershipService.inviteMember(user.id, input);
  }

  @Mutation(() => MembershipEntity)
  addMember(
    @CurrentUser() user: CurrentUserData,
    @Args('membershipId', { type: () => ID }) membershipId: string,
  ) {
    return this.membershipService.addMember(user.id, membershipId);
  }

  @Mutation(() => MembershipEntity)
  removeMember(
    @CurrentUser() user: CurrentUserData,
    @Args('membershipId', { type: () => ID }) membershipId: string,
  ) {
    return this.membershipService.removeMember(user.id, membershipId);
  }

  @Mutation(() => MembershipEntity)
  changeRole(
    @CurrentUser() user: CurrentUserData,
    @Args('input') input: ChangeMembershipRoleInput,
  ) {
    return this.membershipService.changeRole(user.id, input);
  }

  @Query(() => [MembershipEntity])
  getWorkspaceMembers(
    @CurrentUser() user: CurrentUserData,
    @Args('workspaceId', { type: () => ID }) workspaceId: string,
  ) {
    return this.membershipService.getWorkspaceMembers(user.id, workspaceId);
  }
}
