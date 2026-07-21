import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, type CurrentUserData } from '../auth/decorators/current-user.decorator.js';
import { CookieAuthGuard } from '../auth/guards/cookie-auth.guard.js';
import { JsonScalar } from '../core/scalars/json.scalar.js';
import { UpdateSeoMetadataInput } from './dto/update-seo-metadata.input.js';
import { SeoMetadataEntity } from './entity/seo-metadata.entity.js';
import { MetadataGenerator } from './metadata-generator.service.js';
import { RssService } from './rss.service.js';
import { SeoService } from './seo.service.js';
import { SitemapService } from './sitemap.service.js';
import { StructuredDataService } from './structured-data.service.js';

@Resolver(() => SeoMetadataEntity)
export class SeoResolver {
  constructor(
    private readonly seo: SeoService,
    private readonly metadata: MetadataGenerator,
    private readonly structuredData: StructuredDataService,
    private readonly sitemap: SitemapService,
    private readonly rss: RssService,
  ) {}

  @UseGuards(CookieAuthGuard)
  @Query(() => SeoMetadataEntity, { nullable: true })
  getSeoMetadata(
    @CurrentUser() user: CurrentUserData,
    @Args('reportId', { type: () => ID }) reportId: string,
  ) {
    return this.seo.getSeoMetadata(user.id, reportId);
  }

  @UseGuards(CookieAuthGuard)
  @Mutation(() => SeoMetadataEntity)
  updateSeoMetadata(
    @CurrentUser() user: CurrentUserData,
    @Args('input') input: UpdateSeoMetadataInput,
  ) {
    return this.seo.updateSeoMetadata(user.id, input);
  }

  @Query(() => JsonScalar)
  generateMetadata(@Args('reportId', { type: () => ID }) reportId: string) {
    return this.metadata.generateMetadata(reportId);
  }

  @Query(() => JsonScalar)
  generateStructuredData(@Args('reportId', { type: () => ID }) reportId: string) {
    return this.structuredData.generateStructuredData(reportId);
  }

  @Query(() => String)
  generateSitemap() {
    return this.sitemap.generateSitemap();
  }

  @Query(() => String)
  generateRssFeed() {
    return this.rss.generateRssFeed();
  }
}
