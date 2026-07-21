import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { BlockMigrationService } from './block-migration.service.js';
import { BlockRegistryService } from './block-registry.service.js';
import {
  type BlockNode,
  CURRENT_EDITOR_SCHEMA_VERSION,
  type EditorDocument,
} from './editor-document.types.js';

type TiptapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: unknown[];
  text?: string;
};

const tiptapToBlockType: Record<string, string> = {
  blockquote: 'quote',
  codeBlock: 'code',
  horizontalRule: 'divider',
  taskList: 'checklist',
};

@Injectable()
export class EditorDocumentService {
  constructor(
    private readonly registry: BlockRegistryService,
    private readonly migrationService: BlockMigrationService,
  ) {}

  validate(input: unknown): EditorDocument {
    if (!isEditorDocument(input)) {
      throw new BadRequestException('Content does not match the EditorDocument contract.');
    }

    const errors: string[] = [];
    const blockIds = new Set<string>();

    const visit = (block: BlockNode): void => {
      if (blockIds.has(block.id)) {
        errors.push(`Duplicate block id "${block.id}".`);
      }
      blockIds.add(block.id);
      errors.push(...this.registry.validateBlock(block));

      for (const child of block.children ?? []) {
        visit(child);
      }
    };

    for (const block of input.blocks) {
      visit(block);
    }

    if (errors.length > 0) {
      throw new BadRequestException(`Invalid editor document: ${errors.join(' ')}`);
    }

    return input;
  }

  normalize(input: string | unknown): EditorDocument {
    const parsed = typeof input === 'string' ? this.parse(input) : input;
    const document = isEditorDocument(parsed) ? parsed : this.fromTiptap(parsed);
    return this.validate(this.migrate(document));
  }

  extractText(document: EditorDocument): string {
    const textParts: string[] = [];

    const visitContent = (value: unknown): void => {
      if (isRecord(value)) {
        if (typeof value.text === 'string') {
          textParts.push(value.text);
        }

        if (Array.isArray(value.content)) {
          for (const child of value.content) {
            visitContent(child);
          }
        }
      }
    };

    const visitBlock = (block: BlockNode): void => {
      for (const content of block.content ?? []) {
        visitContent(content);
      }
      for (const child of block.children ?? []) {
        visitBlock(child);
      }
    };

    for (const block of document.blocks) {
      visitBlock(block);
    }

    return textParts.join(' ').replace(/\s+/g, ' ').trim();
  }

  migrate(document: EditorDocument): EditorDocument {
    return this.migrationService.migrateDocument(document);
  }

  private parse(input: string): unknown {
    try {
      return JSON.parse(input);
    } catch {
      throw new BadRequestException('contentJson must contain valid JSON.');
    }
  }

  private fromTiptap(input: unknown): EditorDocument {
    if (!isTiptapDocument(input)) {
      throw new BadRequestException('Content is neither an EditorDocument nor a TipTap document.');
    }

    return {
      schemaVersion: CURRENT_EDITOR_SCHEMA_VERSION,
      documentId: randomUUID(),
      blocks: (input.content ?? []).map((node) => this.fromTiptapNode(node)),
      metadata: { sourceFormat: 'tiptap' },
    };
  }

  private fromTiptapNode(node: TiptapNode): BlockNode {
    const childNodes = node.content ?? [];
    const containsBlockChildren = childNodes.some((child) => !isInlineNode(child));

    return {
      id: typeof node.attrs?.blockId === 'string' ? node.attrs.blockId : randomUUID(),
      type: tiptapToBlockType[node.type] ?? node.type,
      version: 1,
      props: omitBlockId(node.attrs),
      ...(containsBlockChildren
        ? { children: childNodes.map((child) => this.fromTiptapNode(child)) }
        : childNodes.length > 0
          ? { content: structuredClone(childNodes) }
          : {}),
    };
  }
}

function isEditorDocument(value: unknown): value is EditorDocument {
  return (
    isRecord(value) &&
    Number.isInteger(value.schemaVersion) &&
    Number(value.schemaVersion) > 0 &&
    typeof value.documentId === 'string' &&
    value.documentId.length > 0 &&
    Array.isArray(value.blocks) &&
    value.blocks.every(isBlockNode) &&
    (value.metadata === undefined || isRecord(value.metadata))
  );
}

function isBlockNode(value: unknown): value is BlockNode {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.type === 'string' &&
    value.type.length > 0 &&
    Number.isInteger(value.version) &&
    Number(value.version) > 0 &&
    isRecord(value.props) &&
    (value.content === undefined || Array.isArray(value.content)) &&
    (value.children === undefined ||
      (Array.isArray(value.children) && value.children.every(isBlockNode)))
  );
}

function isTiptapDocument(value: unknown): value is TiptapNode {
  return (
    isRecord(value) &&
    value.type === 'doc' &&
    (value.content === undefined ||
      (Array.isArray(value.content) &&
        value.content.every((node) => isRecord(node) && typeof node.type === 'string')))
  );
}

function isInlineNode(node: TiptapNode): boolean {
  return node.type === 'text' || node.type === 'hardBreak' || Array.isArray(node.marks);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function omitBlockId(attrs: Record<string, unknown> | undefined): Record<string, unknown> {
  const props = { ...(attrs ?? {}) };
  delete props.blockId;
  return props;
}
