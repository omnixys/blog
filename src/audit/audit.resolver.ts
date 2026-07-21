import { UseGuards } from '@nestjs/common';
import { Args, ID, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, type CurrentUserData } from '../auth/decorators/current-user.decorator.js';
import { CookieAuthGuard } from '../auth/guards/cookie-auth.guard.js';
import { TenantContextService } from '../tenant/tenant-context.service.js';
import { AuditService } from './audit.service.js';
import { AuditEntryEntity } from './entity/audit-entry.entity.js';

@Resolver(() => AuditEntryEntity)
@UseGuards(CookieAuthGuard)
export class AuditResolver {
  constructor(
    private readonly audit: AuditService,
    private readonly tenantContext: TenantContextService,
  ) {}

  @Query(() => [AuditEntryEntity])
  async getAuditTrail(
    @CurrentUser() user: CurrentUserData,
    @Args('aggregateType') aggregateType: string,
    @Args('aggregateId', { type: () => ID }) aggregateId: string,
  ) {
    const tenant = await this.tenantContext.resolveTenant(user.id);
    return this.audit.getAuditTrail(
      tenant.organizationId,
      tenant.workspaceId,
      aggregateType,
      aggregateId,
    );
  }
}
