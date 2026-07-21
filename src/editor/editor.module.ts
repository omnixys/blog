import { Global, Module } from '@nestjs/common';
import { BlockMigrationService } from './block-migration.service.js';
import { BlockRegistryService } from './block-registry.service.js';
import { EditorDocumentService } from './editor-document.service.js';

@Global()
@Module({
  providers: [BlockRegistryService, BlockMigrationService, EditorDocumentService],
  exports: [BlockRegistryService, BlockMigrationService, EditorDocumentService],
})
export class EditorModule {}
