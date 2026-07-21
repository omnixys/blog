import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { toSlug } from '../common/utils/slug.util.js';
import { EditorDocumentService } from '../editor/editor-document.service.js';
import { ReportEventPublisher } from '../events/report-event.publisher.js';
import { Prisma, ReportStatus } from '../prisma/generated/client.ts';
import { PrismaService } from '../prisma/prisma.service.ts';
import { TenantContextService } from '../tenant/tenant-context.service.js';
import { CreateReportInput } from './dto/create-report.input.js';
import { UpdateReportInput } from './dto/update-report.input.js';

@Injectable()
export class ReportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly editorDocumentService: EditorDocumentService,
    private readonly tenantContext: TenantContextService,
    private readonly reportEvents: ReportEventPublisher,
  ) {}

  async create(authorUserId: string, input: CreateReportInput) {
    const author = await this.prisma.author.findUnique({
      where: { userId: authorUserId },
    });

    if (!author) {
      throw new NotFoundException('Author profile not found.');
    }

    const slugBase = toSlug(input.title);
    const slug = await this.ensureUniqueSlug(slugBase);
    const tenant = await this.tenantContext.resolveTenant(authorUserId);
    const document = this.editorDocumentService.normalize(input.contentJson);
    const contentText = this.editorDocumentService.extractText(document) || input.contentText;

    return this.prisma.$transaction(async (tx) => {
      const report = await tx.report.create({
        data: {
          authorId: author.id,
          organizationId: tenant.organizationId,
          workspaceId: tenant.workspaceId,
          teamId: tenant.teamId,
          title: input.title,
          slug,
          excerpt: input.excerpt,
          coverImageUrl: input.coverImageUrl,
          contentJson: document as unknown as Prisma.InputJsonValue,
          contentText,
          visibility: input.visibility,
          categoryId: input.categoryId,
          status: ReportStatus.DRAFT,
        },
      });

      await tx.reportVersion.create({
        data: {
          reportId: report.id,
          organizationId: tenant.organizationId,
          workspaceId: tenant.workspaceId,
          teamId: tenant.teamId,
          versionNumber: 1,
          title: report.title,
          contentJson: report.contentJson as Prisma.InputJsonValue,
          contentText: report.contentText,
          changeSummary: 'Initial draft created',
          createdBy: author.id,
        },
      });

      await tx.draftSyncState.create({
        data: {
          reportId: report.id,
          authorId: author.id,
          organizationId: tenant.organizationId,
          workspaceId: tenant.workspaceId,
          teamId: tenant.teamId,
          localVersion: 1,
          serverVersion: 1,
        },
      });

      await this.syncTags(
        tx,
        report.id,
        input.tagNames,
        tenant.organizationId,
        tenant.workspaceId,
        tenant.teamId,
      );
      await this.reportEvents.publishReportCreated(
        {
          reportId: report.id,
          organizationId: tenant.organizationId,
          workspaceId: tenant.workspaceId,
          actorId: author.id,
          title: report.title,
          slug: report.slug,
          status: report.status,
          visibility: report.visibility,
        },
        tx,
      );

      return tx.report.findUniqueOrThrow({
        where: { id: report.id },
        include: {
          author: true,
          category: true,
          tags: { include: { tag: true } },
        },
      });
    });
  }

  async update(authorUserId: string, input: UpdateReportInput) {
    const report = await this.prisma.report.findUnique({
      where: { id: input.reportId },
      include: { author: true },
    });

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    if (report.author.userId !== authorUserId) {
      throw new ForbiddenException('You can edit only your own reports.');
    }

    if (!report.organizationId || !report.workspaceId) {
      throw new ForbiddenException('Tenantless reports must be migrated before editing.');
    }
    await this.tenantContext.requireWorkspaceAccess(authorUserId, report.workspaceId);
    const organizationId = report.organizationId;
    const workspaceId = report.workspaceId;

    const document = input.contentJson
      ? this.editorDocumentService.normalize(input.contentJson)
      : undefined;
    const contentText = document
      ? this.editorDocumentService.extractText(document) || input.contentText || report.contentText
      : (input.contentText ?? report.contentText);

    return this.prisma.$transaction(async (tx) => {
      const nextVersion = (await tx.reportVersion.count({ where: { reportId: report.id } })) + 1;

      const updated = await tx.report.update({
        where: { id: report.id },
        data: {
          title: input.title ?? report.title,
          excerpt: input.excerpt ?? report.excerpt,
          coverImageUrl: input.coverImageUrl ?? report.coverImageUrl,
          contentJson: document
            ? (document as unknown as Prisma.InputJsonValue)
            : (report.contentJson as Prisma.InputJsonValue),
          contentText,
          visibility: input.visibility ?? report.visibility,
          categoryId: input.categoryId ?? report.categoryId,
        },
      });

      await tx.reportVersion.create({
        data: {
          reportId: report.id,
          organizationId: report.organizationId,
          workspaceId: report.workspaceId,
          teamId: report.teamId,
          versionNumber: nextVersion,
          title: updated.title,
          contentJson: updated.contentJson as Prisma.InputJsonValue,
          contentText: updated.contentText,
          changeSummary: input.changeSummary ?? 'Report updated',
          createdBy: report.authorId,
        },
      });

      if (input.tagNames) {
        await this.syncTags(
          tx,
          report.id,
          input.tagNames,
          organizationId,
          workspaceId,
          report.teamId,
        );
      }
      await this.reportEvents.publishReportUpdated(
        {
          reportId: updated.id,
          organizationId,
          workspaceId,
          actorId: report.authorId,
          title: updated.title,
          slug: updated.slug,
          status: updated.status,
          visibility: updated.visibility,
          aggregateVersion: nextVersion,
        },
        tx,
      );

      return tx.report.findUniqueOrThrow({
        where: { id: report.id },
        include: {
          author: true,
          category: true,
          tags: { include: { tag: true } },
        },
      });
    });
  }

  async getById(reportId: string) {
    return this.prisma.report.findFirst({
      where: { id: reportId, organizationId: { not: null }, workspaceId: { not: null } },
      include: {
        author: true,
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }

  async getBySlug(slug: string) {
    return this.prisma.report.findFirst({
      where: { slug, organizationId: { not: null }, workspaceId: { not: null } },
      include: {
        author: true,
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }

  async getReports(authorUserId?: string) {
    if (authorUserId) {
      const author = await this.prisma.author.findUnique({
        where: { userId: authorUserId },
      });
      const tenant = await this.tenantContext.resolveTenant(authorUserId);

      return this.prisma.report.findMany({
        where: author
          ? {
              authorId: author.id,
              organizationId: tenant.organizationId,
              workspaceId: tenant.workspaceId,
            }
          : { id: '__missing-author__' },
        include: {
          author: true,
          category: true,
          tags: { include: { tag: true } },
        },
        orderBy: { updatedAt: 'desc' },
      });
    }

    return this.prisma.report.findMany({
      where: {
        status: ReportStatus.PUBLISHED,
        organizationId: { not: null },
        workspaceId: { not: null },
      },
      include: {
        author: true,
        category: true,
        tags: { include: { tag: true } },
      },
      orderBy: { publishedAt: 'desc' },
    });
  }

  private async ensureUniqueSlug(base: string): Promise<string> {
    let candidate = base;
    let counter = 1;

    while (await this.prisma.report.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-${counter++}`;
    }

    return candidate;
  }

  private async syncTags(
    tx: Prisma.TransactionClient,
    reportId: string,
    tagNames: string[],
    organizationId: string | null,
    workspaceId: string | null,
    teamId: string | null | undefined,
  ) {
    await tx.reportTag.deleteMany({ where: { reportId } });

    for (const rawName of tagNames) {
      const name = rawName.trim();
      const slug = toSlug(name);

      const tag = await tx.tag.upsert({
        where: { slug },
        update: { name },
        create: { name, slug, organizationId, workspaceId, teamId },
      });

      await tx.reportTag.create({
        data: {
          reportId,
          tagId: tag.id,
        },
      });
    }
  }
}
