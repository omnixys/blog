import { Global, Module } from '@nestjs/common';
import { TenantGuard } from './tenant.guard.js';
import { TenantAccessService } from './tenant-access.service.js';
import { TenantContextService } from './tenant-context.service.js';

@Global()
@Module({
  providers: [TenantContextService, TenantAccessService, TenantGuard],
  exports: [TenantContextService, TenantAccessService, TenantGuard],
})
export class TenantModule {}
