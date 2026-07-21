import { BadRequestException } from '@nestjs/common';
import { BlockMigrationService } from './block-migration.service.js';
import { BlockRegistryService } from './block-registry.service.js';
import { EditorDocumentService } from './editor-document.service.js';

describe('EditorDocumentService', () => {
  const service = new EditorDocumentService(
    new BlockRegistryService(),
    new BlockMigrationService(),
  );

  it('normalizes legacy TipTap JSON and extracts text', () => {
    const document = service.normalize({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Hello Bloxys' }],
        },
      ],
    });

    expect(document.schemaVersion).toBe(1);
    expect(document.blocks[0]?.type).toBe('paragraph');
    expect(service.extractText(document)).toBe('Hello Bloxys');
  });

  it('preserves unknown blocks without crashing', () => {
    const document = service.normalize({
      type: 'doc',
      content: [{ type: 'futureBlock', attrs: { feature: true } }],
    });

    expect(document.blocks[0]?.type).toBe('futureBlock');
  });

  it('rejects duplicate block ids', () => {
    expect(() =>
      service.validate({
        schemaVersion: 1,
        documentId: 'document-1',
        blocks: [
          { id: 'same', type: 'paragraph', version: 1, props: {} },
          { id: 'same', type: 'paragraph', version: 1, props: {} },
        ],
      }),
    ).toThrow(BadRequestException);
  });
});
