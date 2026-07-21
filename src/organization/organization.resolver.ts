import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, type CurrentUserData } from '../auth/decorators/current-user.decorator.js';
import { CookieAuthGuard } from '../auth/guards/cookie-auth.guard.js';
import { CreateOrganizationInput } from './dto/create-organization.input.js';
import { OrganizationEntity } from './entity/organization.entity.js';
import { OrganizationService } from './organization.service.js';

@Resolver(() => OrganizationEntity)
@UseGuards(CookieAuthGuard)
export class OrganizationResolver {
  constructor(private readonly organizationService: OrganizationService) {}

  @Mutation(() => OrganizationEntity)
  createOrganization(
    @CurrentUser() user: CurrentUserData,
    @Args('input') input: CreateOrganizationInput,
  ) {
    return this.organizationService.createOrganization(user.id, input);
  }

  @Query(() => [OrganizationEntity])
  getMyOrganizations(@CurrentUser() user: CurrentUserData) {
    return this.organizationService.getMyOrganizations(user.id);
  }
}
