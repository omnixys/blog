import { Injectable } from '@nestjs/common';
import { type BlockNode, SUPPORTED_BLOCK_TYPES } from './editor-document.types.js';

type BlockValidator = (block: BlockNode) => string[];

@Injectable()
export class BlockRegistryService {
  private readonly validators = new Map<string, BlockValidator>([
    ['paragraph', () => []],
    [
      'heading',
      (block) => {
        const level = block.props.level;
        return typeof level === 'number' && level >= 1 && level <= 6
          ? []
          : ['Heading level must be between 1 and 6.'];
      },
    ],
    ['quote', () => []],
    ['code', () => []],
    ['divider', () => []],
    ['image', () => []],
    ['table', () => []],
    ['callout', () => []],
    ['checklist', () => []],
  ]);

  isSupported(type: string): boolean {
    return this.validators.has(type);
  }

  getSupportedTypes(): readonly string[] {
    return SUPPORTED_BLOCK_TYPES;
  }

  validateBlock(block: BlockNode): string[] {
    const errors = this.validators.get(block.type)?.(block) ?? [];

    for (const child of block.children ?? []) {
      errors.push(...this.validateBlock(child));
    }

    return errors;
  }
}
