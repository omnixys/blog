import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, type CurrentUserData } from '../auth/decorators/current-user.decorator.js';
import { CookieAuthGuard } from '../auth/guards/cookie-auth.guard.js';
import { CreateWorkspaceInput } from './dto/create-workspace.input.js';
import { WorkspaceEntity } from './entity/workspace.entity.js';
import { WorkspaceService } from './workspace.service.js';

@Resolver(() => WorkspaceEntity)
@UseGuards(CookieAuthGuard)
export class WorkspaceResolver {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Mutation(() => WorkspaceEntity)
  createWorkspace(
    @CurrentUser() user: CurrentUserData,
    @Args('input') input: CreateWorkspaceInput,
  ) {
    return this.workspaceService.createWorkspace(user.id, input);
  }

  @Query(() => [WorkspaceEntity])
  getOrganizationWorkspaces(
    @CurrentUser() user: CurrentUserData,
    @Args('organizationId', { type: () => ID }) organizationId: string,
  ) {
    return this.workspaceService.getOrganizationWorkspaces(user.id, organizationId);
  }
}
