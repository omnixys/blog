import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ContentFlagStatus, WorkspaceRole } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantAccessService } from '../tenant/tenant-access.service.js';
import { TenantContextService } from '../tenant/tenant-context.service.js';
import type { FlagContentInput, ResolveContentFlagInput } from './dto/moderation.inputs.js';

@Injectable()
export class ModerationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
    private readonly tenantAccess: TenantAccessService,
  ) {}

  async flagContent(userId: string, input: FlagContentInput) {
    if (!input.reportId && !input.commentId) {
      throw new BadRequestException('A reportId or commentId is required.');
    }
    const tenant = await this.tenantContext.resolveTenant(userId);
    return this.prisma.contentFlag.create({
      data: {
        organizationId: tenant.organizationId,
        workspaceId: tenant.workspaceId,
        reportId: input.reportId,
        commentId: input.commentId,
        reportedBy: tenant.actorId,
        reason: input.reason,
      },
    });
  }

  async unflagContent(userId: string, flagId: string) {
    const flag = await this.requireFlagAccess(userId, flagId);
    return this.prisma.contentFlag.update({
      where: { id: flag.id },
      data: { status: ContentFlagStatus.DISMISSED },
    });
  }

  async resolveFlag(userId: string, input: ResolveContentFlagInput) {
    const flag = await this.requireFlagAccess(userId, input.flagId, true);
    const author = await this.prisma.author.findUnique({ where: { userId } });
    return this.prisma.contentFlag.update({
      where: { id: flag.id },
      data: {
        status: input.dismiss ? ContentFlagStatus.DISMISSED : ContentFlagStatus.RESOLVED,
        resolution: input.resolution,
        resolvedBy: author?.id,
      },
    });
  }

  async getModerationQueue(userId: string, workspaceId: string) {
    await this.tenantAccess.requireRole(userId, { workspaceId }, [
      WorkspaceRole.ADMIN,
      WorkspaceRole.MODERATOR,
    ]);
    return this.prisma.contentFlag.findMany({
      where: { workspaceId, status: ContentFlagStatus.OPEN },
      orderBy: { createdAt: 'asc' },
    });
  }

  private async requireFlagAccess(userId: string, flagId: string, moderator = false) {
    const flag = await this.prisma.contentFlag.findUnique({ where: { id: flagId } });
    if (!flag || !(await this.tenantAccess.canAccessWorkspace(userId, flag.workspaceId))) {
      throw new NotFoundException('Content flag not found.');
    }
    if (moderator) {
      await this.tenantAccess.requireRole(userId, { workspaceId: flag.workspaceId }, [
        WorkspaceRole.ADMIN,
        WorkspaceRole.MODERATOR,
      ]);
    }
    return flag;
  }
}
