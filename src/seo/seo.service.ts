import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../prisma/generated/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TenantAccessService } from '../tenant/tenant-access.service.js';
import type { UpdateSeoMetadataInput } from './dto/update-seo-metadata.input.js';

@Injectable()
export class SeoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantAccess: TenantAccessService,
  ) {}

  async getSeoMetadata(userId: string, reportId: string) {
    const report = await this.requireAccessibleReport(userId, reportId);
    return this.prisma.seoMetadata.findUnique({ where: { reportId: report.id } });
  }

  async updateSeoMetadata(userId: string, input: UpdateSeoMetadataInput) {
    const report = await this.requireAccessibleReport(userId, input.reportId);
    this.validateSeoMetadata(input);

    const data = {
      metaTitle: input.metaTitle,
      metaDescription: input.metaDescription,
      canonicalUrl: input.canonicalUrl,
      openGraphTitle: input.openGraphTitle,
      openGraphDescription: input.openGraphDescription,
      openGraphImageUrl: input.openGraphImageUrl,
      twitterCard: input.twitterCard,
      twitterTitle: input.twitterTitle,
      twitterDescription: input.twitterDescription,
      twitterImageUrl: input.twitterImageUrl,
      structuredDataOverride: input.structuredDataOverride as unknown as Prisma.InputJsonValue,
      robotsIndex: input.robotsIndex,
      robotsFollow: input.robotsFollow,
    };

    return this.prisma.seoMetadata.upsert({
      where: { reportId: report.id },
      update: data,
      create: {
        reportId: report.id,
        organizationId: report.organizationId,
        workspaceId: report.workspaceId,
        ...data,
      },
    });
  }

  validateSeoMetadata(input: UpdateSeoMetadataInput): void {
    if (input.metaTitle && input.metaTitle.length > 70) {
      throw new BadRequestException('Meta title must not exceed 70 characters.');
    }
    if (input.metaDescription && input.metaDescription.length > 180) {
      throw new BadRequestException('Meta description must not exceed 180 characters.');
    }
    if (input.canonicalUrl && !URL.canParse(input.canonicalUrl)) {
      throw new BadRequestException('Canonical URL is invalid.');
    }
  }

  private async requireAccessibleReport(userId: string, reportId: string) {
    const report = await this.prisma.report.findFirst({
      where: { id: reportId, organizationId: { not: null }, workspaceId: { not: null } },
    });
    if (!report?.organizationId || !report.workspaceId) {
      throw new NotFoundException('Tenant report not found.');
    }
    if (!(await this.tenantAccess.canAccessWorkspace(userId, report.workspaceId))) {
      throw new NotFoundException('Tenant report not found.');
    }
    return { ...report, organizationId: report.organizationId, workspaceId: report.workspaceId };
  }
}
