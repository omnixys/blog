import { BadRequestException, Injectable } from '@nestjs/common';
import { CURRENT_EDITOR_SCHEMA_VERSION, type EditorDocument } from './editor-document.types.js';

@Injectable()
export class BlockMigrationService {
  migrateDocument(document: EditorDocument): EditorDocument {
    if (document.schemaVersion > CURRENT_EDITOR_SCHEMA_VERSION) {
      throw new BadRequestException(
        `Editor document schema version ${document.schemaVersion} is newer than supported version ${CURRENT_EDITOR_SCHEMA_VERSION}.`,
      );
    }

    if (document.schemaVersion < CURRENT_EDITOR_SCHEMA_VERSION) {
      throw new BadRequestException(
        `No editor document migration exists for schema version ${document.schemaVersion}.`,
      );
    }

    return structuredClone(document);
  }
}
