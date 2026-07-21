import { ForbiddenException, Injectable } from '@nestjs/common';
import { MembershipStatus, OrganizationRole, WorkspaceRole } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TenantAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async canAccessOrganization(userId: string, organizationId: string): Promise<boolean> {
    return (await this.findMembership(userId, { organizationId })) !== null;
  }

  async canAccessWorkspace(userId: string, workspaceId: string): Promise<boolean> {
    return (await this.findMembership(userId, { workspaceId })) !== null;
  }

  async requireRole(
    userId: string,
    scope: { organizationId?: string; workspaceId?: string },
    roles: Array<OrganizationRole | WorkspaceRole>,
  ): Promise<void> {
    const membership = await this.findMembership(userId, scope);
    const hasRole =
      membership !== null &&
      (roles.includes(membership.organizationRole) ||
        (membership.workspaceRole !== null && roles.includes(membership.workspaceRole)));

    if (!hasRole) {
      throw new ForbiddenException('Required tenant role is missing.');
    }
  }

  private async findMembership(
    userId: string,
    scope: { organizationId?: string; workspaceId?: string },
  ) {
    const author = await this.prisma.author.findUnique({ where: { userId } });
    if (!author) {
      return null;
    }

    return this.prisma.membership.findFirst({
      where: {
        authorId: author.id,
        status: MembershipStatus.ACTIVE,
        ...scope,
      },
    });
  }
}
