import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, type CurrentUserData } from '../auth/decorators/current-user.decorator.js';
import { CookieAuthGuard } from '../auth/guards/cookie-auth.guard.js';
import { FlagContentInput, ResolveContentFlagInput } from './dto/moderation.inputs.js';
import { ContentFlagEntity } from './entity/content-flag.entity.js';
import { ModerationService } from './moderation.service.js';

@Resolver(() => ContentFlagEntity)
@UseGuards(CookieAuthGuard)
export class ModerationResolver {
  constructor(private readonly moderation: ModerationService) {}

  @Mutation(() => ContentFlagEntity)
  flagContent(@CurrentUser() user: CurrentUserData, @Args('input') input: FlagContentInput) {
    return this.moderation.flagContent(user.id, input);
  }

  @Mutation(() => ContentFlagEntity)
  unflagContent(
    @CurrentUser() user: CurrentUserData,
    @Args('flagId', { type: () => ID }) flagId: string,
  ) {
    return this.moderation.unflagContent(user.id, flagId);
  }

  @Mutation(() => ContentFlagEntity)
  resolveContentFlag(
    @CurrentUser() user: CurrentUserData,
    @Args('input') input: ResolveContentFlagInput,
  ) {
    return this.moderation.resolveFlag(user.id, input);
  }

  @Query(() => [ContentFlagEntity])
  getModerationQueue(
    @CurrentUser() user: CurrentUserData,
    @Args('workspaceId', { type: () => ID }) workspaceId: string,
  ) {
    return this.moderation.getModerationQueue(user.id, workspaceId);
  }
}
