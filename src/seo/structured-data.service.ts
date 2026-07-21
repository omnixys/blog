import { Injectable } from '@nestjs/common';
import { MetadataGenerator, publicBaseUrl } from './metadata-generator.service.js';

@Injectable()
export class StructuredDataService {
  constructor(private readonly metadata: MetadataGenerator) {}

  async generateStructuredData(reportId: string): Promise<Record<string, unknown>> {
    const generated = await this.metadata.generateMetadata(reportId);
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: generated.title,
      description: generated.description,
      mainEntityOfPage: generated.canonicalUrl,
      publisher: {
        '@type': 'Organization',
        name: 'Omnixys',
        url: publicBaseUrl(),
      },
    };
  }
}
