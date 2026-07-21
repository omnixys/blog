import { Module } from '@nestjs/common';
import { MetadataGenerator } from './metadata-generator.service.js';
import { RssService } from './rss.service.js';
import { SeoResolver } from './seo.resolver.js';
import { SeoService } from './seo.service.js';
import { SitemapService } from './sitemap.service.js';
import { StructuredDataService } from './structured-data.service.js';

@Module({
  providers: [
    SeoService,
    MetadataGenerator,
    StructuredDataService,
    SitemapService,
    RssService,
    SeoResolver,
  ],
  exports: [SeoService, MetadataGenerator, StructuredDataService, SitemapService, RssService],
})
export class SeoModule {}
