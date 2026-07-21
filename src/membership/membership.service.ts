import { Injectable, NotFoundException } from '@nestjs/common';
import { MembershipStatus, OrganizationRole, WorkspaceRole } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantAccessService } from '../tenant/tenant-access.service.js';
import type { ChangeMembershipRoleInput, InviteMemberInput } from './dto/invite-member.input.js';

const membershipAdminRoles = [OrganizationRole.OWNER, OrganizationRole.ADMIN, WorkspaceRole.ADMIN];

@Injectable()
export class MembershipService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantAccess: TenantAccessService,
  ) {}

  async inviteMember(actorUserId: string, input: InviteMemberInput) {
    await this.tenantAccess.requireRole(
      actorUserId,
      { organizationId: input.organizationId, workspaceId: input.workspaceId },
      membershipAdminRoles,
    );

    const author = await this.prisma.author.findUnique({ where: { userId: input.userId } });
    if (!author) {
      throw new NotFoundException('Invited author profile not found.');
    }

    return this.prisma.membership.create({
      data: {
        organizationId: input.organizationId,
        workspaceId: input.workspaceId,
        teamId: input.teamId,
        authorId: author.id,
        organizationRole: input.organizationRole,
        workspaceRole: input.workspaceRole,
        status: MembershipStatus.INVITED,
      },
    });
  }

  async addMember(actorUserId: string, membershipId: string) {
    const membership = await this.requireManageableMembership(actorUserId, membershipId);
    return this.prisma.membership.update({
      where: { id: membership.id },
      data: { status: MembershipStatus.ACTIVE, joinedAt: new Date() },
    });
  }

  async removeMember(actorUserId: string, membershipId: string) {
    const membership = await this.requireManageableMembership(actorUserId, membershipId);
    return this.prisma.membership.update({
      where: { id: membership.id },
      data: { status: MembershipStatus.REMOVED },
    });
  }

  async changeRole(actorUserId: string, input: ChangeMembershipRoleInput) {
    const membership = await this.requireManageableMembership(actorUserId, input.membershipId);
    return this.prisma.membership.update({
      where: { id: membership.id },
      data: {
        organizationRole: input.organizationRole,
        workspaceRole: input.workspaceRole,
      },
    });
  }

  async getWorkspaceMembers(userId: string, workspaceId: string) {
    if (!(await this.tenantAccess.canAccessWorkspace(userId, workspaceId))) {
      return [];
    }

    return this.prisma.membership.findMany({
      where: { workspaceId, status: MembershipStatus.ACTIVE },
      orderBy: { createdAt: 'asc' },
    });
  }

  private async requireManageableMembership(actorUserId: string, membershipId: string) {
    const membership = await this.prisma.membership.findUnique({ where: { id: membershipId } });
    if (!membership) {
      throw new NotFoundException('Membership not found.');
    }

    await this.tenantAccess.requireRole(
      actorUserId,
      {
        organizationId: membership.organizationId,
        workspaceId: membership.workspaceId ?? undefined,
      },
      membershipAdminRoles,
    );
    return membership;
  }
}
