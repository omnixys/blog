import { ForbiddenException } from '@nestjs/common';
import { TenantAccessService } from './tenant-access.service.js';

jest.mock('../prisma/generated/client.js', () => ({
  MembershipStatus: { ACTIVE: 'ACTIVE' },
  OrganizationRole: { OWNER: 'OWNER', ADMIN: 'ADMIN', MEMBER: 'MEMBER' },
  WorkspaceRole: { ADMIN: 'ADMIN' },
}));
jest.mock('../prisma/prisma.service.js', () => ({ PrismaService: class PrismaService {} }));

describe('TenantAccessService', () => {
  const prisma = {
    author: {
      findUnique: jest.fn(),
    },
    membership: {
      findFirst: jest.fn(),
    },
  };
  const service = new TenantAccessService(prisma as never);

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.author.findUnique.mockResolvedValue({ id: 'author-1' });
  });

  it('allows organization access for an active membership', async () => {
    prisma.membership.findFirst.mockResolvedValue({
      organizationRole: 'MEMBER',
      workspaceRole: null,
    });

    await expect(service.canAccessOrganization('user-1', 'org-1')).resolves.toBe(true);
  });

  it('rejects missing required roles', async () => {
    prisma.membership.findFirst.mockResolvedValue({
      organizationRole: 'MEMBER',
      workspaceRole: null,
    });

    await expect(
      service.requireRole('user-1', { organizationId: 'org-1' }, ['ADMIN' as never]),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
