import { Injectable, NotFoundException } from '@nestjs/common';
import { OrganizationEventPublisher } from '../events/organization-event.publisher.js';
import { MembershipStatus, OrganizationRole } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateOrganizationInput } from './dto/create-organization.input.js';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly organizationEvents: OrganizationEventPublisher,
  ) {}

  async createOrganization(userId: string, input: CreateOrganizationInput) {
    const author = await this.prisma.author.findUnique({ where: { userId } });
    if (!author) {
      throw new NotFoundException('Author profile not found.');
    }

    return this.prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({ data: input });
      await tx.membership.create({
        data: {
          organizationId: organization.id,
          authorId: author.id,
          organizationRole: OrganizationRole.OWNER,
          status: MembershipStatus.ACTIVE,
          joinedAt: new Date(),
        },
      });
      await tx.author.update({
        where: { id: author.id },
        data: { organizationId: organization.id },
      });
      await this.organizationEvents.publishOrganizationCreated(
        {
          organizationId: organization.id,
          actorId: author.id,
          name: organization.name,
          slug: organization.slug,
        },
        tx,
      );
      return organization;
    });
  }

  async getMyOrganizations(userId: string) {
    const author = await this.prisma.author.findUnique({ where: { userId } });
    if (!author) {
      return [];
    }

    return this.prisma.organization.findMany({
      where: { memberships: { some: { authorId: author.id, status: MembershipStatus.ACTIVE } } },
      orderBy: { name: 'asc' },
    });
  }
}
