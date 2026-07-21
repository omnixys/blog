import {
  type Author,
  MembershipStatus,
  OrganizationRole,
  type PrismaClient,
  WorkspaceRole,
} from '../../src/prisma/generated/client.js';

export async function seedDefaultTenant(prisma: PrismaClient) {
  const organization = await prisma.organization.upsert({
    where: { slug: 'omnixys' },
    update: { name: 'Omnixys' },
    create: { name: 'Omnixys', slug: 'omnixys' },
  });

  const workspace = await prisma.workspace.upsert({
    where: {
      organizationId_slug: {
        organizationId: organization.id,
        slug: 'default',
      },
    },
    update: { name: 'Default Workspace' },
    create: {
      organizationId: organization.id,
      name: 'Default Workspace',
      slug: 'default',
    },
  });

  return { organization, workspace };
}

export async function seedDefaultMemberships(
  prisma: PrismaClient,
  authors: Author[],
  tenant: Awaited<ReturnType<typeof seedDefaultTenant>>,
) {
  for (const [index, author] of authors.entries()) {
    await prisma.author.update({
      where: { id: author.id },
      data: { organizationId: tenant.organization.id },
    });

    const existing = await prisma.membership.findFirst({
      where: {
        organizationId: tenant.organization.id,
        workspaceId: tenant.workspace.id,
        authorId: author.id,
      },
    });

    if (!existing) {
      await prisma.membership.create({
        data: {
          organizationId: tenant.organization.id,
          workspaceId: tenant.workspace.id,
          authorId: author.id,
          organizationRole: index === 0 ? OrganizationRole.OWNER : OrganizationRole.MEMBER,
          workspaceRole: index === 0 ? WorkspaceRole.ADMIN : WorkspaceRole.EDITOR,
          status: MembershipStatus.ACTIVE,
          joinedAt: new Date(),
        },
      });
    }
  }
}

export async function backfillDefaultTenant(
  prisma: PrismaClient,
  tenant: Awaited<ReturnType<typeof seedDefaultTenant>>,
) {
  const data = {
    organizationId: tenant.organization.id,
    workspaceId: tenant.workspace.id,
  };

  await prisma.$transaction([
    prisma.category.updateMany({ where: { organizationId: null }, data }),
    prisma.tag.updateMany({ where: { organizationId: null }, data }),
    prisma.report.updateMany({ where: { organizationId: null }, data }),
    prisma.reportVersion.updateMany({ where: { organizationId: null }, data }),
    prisma.mediaAsset.updateMany({ where: { organizationId: null }, data }),
    prisma.exportJob.updateMany({ where: { organizationId: null }, data }),
    prisma.draftSyncState.updateMany({ where: { organizationId: null }, data }),
    prisma.comment.updateMany({ where: { organizationId: null }, data }),
    prisma.reaction.updateMany({ where: { organizationId: null }, data }),
    prisma.readingStat.updateMany({ where: { organizationId: null }, data }),
  ]);
}
