import { Injectable, NotFoundException } from '@nestjs/common';
import { OrganizationEventPublisher } from '../events/organization-event.publisher.js';
import { MembershipStatus, OrganizationRole, WorkspaceRole } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantAccessService } from '../tenant/tenant-access.service.js';
import type { CreateWorkspaceInput } from './dto/create-workspace.input.js';

@Injectable()
export class WorkspaceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantAccess: TenantAccessService,
    private readonly organizationEvents: OrganizationEventPublisher,
  ) {}

  async createWorkspace(userId: string, input: CreateWorkspaceInput) {
    await this.tenantAccess.requireRole(userId, { organizationId: input.organizationId }, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ]);

    const author = await this.prisma.author.findUnique({ where: { userId } });
    if (!author) {
      throw new NotFoundException('Author profile not found.');
    }

    return this.prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.create({ data: input });
      await tx.membership.create({
        data: {
          organizationId: input.organizationId,
          workspaceId: workspace.id,
          authorId: author.id,
          organizationRole: OrganizationRole.OWNER,
          workspaceRole: WorkspaceRole.ADMIN,
          status: MembershipStatus.ACTIVE,
          joinedAt: new Date(),
        },
      });
      await this.organizationEvents.publishWorkspaceCreated(
        {
          organizationId: input.organizationId,
          workspaceId: workspace.id,
          actorId: author.id,
          name: workspace.name,
          slug: workspace.slug,
        },
        tx,
      );
      return workspace;
    });
  }

  async getOrganizationWorkspaces(userId: string, organizationId: string) {
    if (!(await this.tenantAccess.canAccessOrganization(userId, organizationId))) {
      return [];
    }

    return this.prisma.workspace.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
    });
  }
}
