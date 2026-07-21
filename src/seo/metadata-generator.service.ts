import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MetadataGenerator {
  constructor(private readonly prisma: PrismaService) {}

  async generateMetadata(reportId: string) {
    const report = await this.prisma.report.findFirst({
      where: { id: reportId, status: 'PUBLISHED', organizationId: { not: null } },
      include: { seoMetadata: true },
    });
    if (!report) {
      throw new NotFoundException('Published report not found.');
    }

    return {
      title: report.seoMetadata?.metaTitle ?? report.title,
      description: report.seoMetadata?.metaDescription ?? report.excerpt ?? '',
      canonicalUrl: this.generateCanonicalUrl(report.slug, report.seoMetadata?.canonicalUrl),
      openGraph: this.generateOpenGraph(report),
      twitter: this.generateTwitterCard(report),
      robots: {
        index: report.seoMetadata?.robotsIndex ?? true,
        follow: report.seoMetadata?.robotsFollow ?? true,
      },
    };
  }

  generateCanonicalUrl(slug: string, override?: string | null): string {
    return override ?? `${publicBaseUrl()}/${slug}`;
  }

  generateOpenGraph(report: {
    title: string;
    excerpt: string | null;
    coverImageUrl: string | null;
    seoMetadata: {
      openGraphTitle: string | null;
      openGraphDescription: string | null;
      openGraphImageUrl: string | null;
    } | null;
  }) {
    return {
      title: report.seoMetadata?.openGraphTitle ?? report.title,
      description: report.seoMetadata?.openGraphDescription ?? report.excerpt ?? '',
      image: report.seoMetadata?.openGraphImageUrl ?? report.coverImageUrl,
    };
  }

  generateTwitterCard(report: {
    title: string;
    excerpt: string | null;
    coverImageUrl: string | null;
    seoMetadata: {
      twitterCard: string | null;
      twitterTitle: string | null;
      twitterDescription: string | null;
      twitterImageUrl: string | null;
    } | null;
  }) {
    return {
      card: report.seoMetadata?.twitterCard ?? 'summary_large_image',
      title: report.seoMetadata?.twitterTitle ?? report.title,
      description: report.seoMetadata?.twitterDescription ?? report.excerpt ?? '',
      image: report.seoMetadata?.twitterImageUrl ?? report.coverImageUrl,
    };
  }
}

export function publicBaseUrl(): string {
  return process.env.BLOXYS_PUBLIC_URL ?? 'https://bloxys.omnixys.com';
}
