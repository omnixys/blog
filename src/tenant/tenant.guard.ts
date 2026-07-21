import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { FastifyRequest } from 'fastify';
import type { TenantContext } from './tenant.types.js';
import { TenantContextService } from './tenant-context.service.js';

type TenantRequest = FastifyRequest & { tenant?: TenantContext };

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly tenantContext: TenantContextService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const gql = GqlExecutionContext.create(context);
    const request = gql.getContext<{ req: TenantRequest }>().req;
    const userId = request.user?.sub;

    if (!userId) {
      return false;
    }

    const organizationId = headerValue(request.headers['x-organization-id']);
    const workspaceId = headerValue(request.headers['x-workspace-id']);
    request.tenant = await this.tenantContext.resolveTenant(userId, organizationId, workspaceId);
    return true;
  }
}

function headerValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
