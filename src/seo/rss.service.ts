import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { publicBaseUrl } from './metadata-generator.service.js';

@Injectable()
export class RssService {
  constructor(private readonly prisma: PrismaService) {}

  async generateRssFeed(): Promise<string> {
    const reports = await this.prisma.report.findMany({
      where: {
        status: 'PUBLISHED',
        visibility: 'PUBLIC',
        organizationId: { not: null },
        workspaceId: { not: null },
      },
      orderBy: { publishedAt: 'desc' },
      take: 50,
    });
    const items = reports
      .map(
        (report) =>
          `<item><title>${escapeXml(report.title)}</title><link>${publicBaseUrl()}/${escapeXml(report.slug)}</link><description>${escapeXml(report.excerpt ?? '')}</description></item>`,
      )
      .join('');
    return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Bloxys</title><link>${publicBaseUrl()}</link>${items}</channel></rss>`;
  }
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
