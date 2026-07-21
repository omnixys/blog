import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { publicBaseUrl } from './metadata-generator.service.js';

@Injectable()
export class SitemapService {
  constructor(private readonly prisma: PrismaService) {}

  async generateSitemap(): Promise<string> {
    const reports = await this.prisma.report.findMany({
      where: {
        status: 'PUBLISHED',
        visibility: 'PUBLIC',
        organizationId: { not: null },
        workspaceId: { not: null },
      },
      select: { slug: true, updatedAt: true },
    });
    const urls = reports
      .map(
        (report) =>
          `<url><loc>${publicBaseUrl()}/${escapeXml(report.slug)}</loc><lastmod>${report.updatedAt.toISOString()}</lastmod></url>`,
      )
      .join('');
    return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  }
}

function escapeXml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
