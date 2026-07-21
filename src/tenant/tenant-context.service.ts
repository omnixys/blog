import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { MembershipStatus } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { TenantContext } from './tenant.types.js';

@Injectable()
export class TenantContextService {
  constructor(private readonly prisma: PrismaService) {}

  async resolveTenant(
    userId: string,
    organizationId?: string,
    workspaceId?: string,
  ): Promise<TenantContext> {
    const author = await this.prisma.author.findUnique({ where: { userId } });
    if (!author) {
      throw new NotFoundException('Author profile not found.');
    }

    const membership = await this.prisma.membership.findFirst({
      where: {
        authorId: author.id,
        status: MembershipStatus.ACTIVE,
        ...(organizationId ? { organizationId } : {}),
        ...(workspaceId ? { workspaceId } : { workspaceId: { not: null } }),
      },
      orderBy: { createdAt: 'asc' },
    });

    if (!membership?.workspaceId) {
      throw new ForbiddenException('No active workspace membership found.');
    }

    return {
      actorId: author.id,
      organizationId: membership.organizationId,
      workspaceId: membership.workspaceId,
      ...(membership.teamId ? { teamId: membership.teamId } : {}),
    };
  }

  async requireWorkspaceAccess(userId: string, workspaceId: string): Promise<TenantContext> {
    return this.resolveTenant(userId, undefined, workspaceId);
  }
}
