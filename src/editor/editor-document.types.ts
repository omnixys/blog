export const CURRENT_EDITOR_SCHEMA_VERSION = 1;

export const SUPPORTED_BLOCK_TYPES = [
  'paragraph',
  'heading',
  'quote',
  'code',
  'divider',
  'image',
  'table',
  'callout',
  'checklist',
] as const;

export interface BlockNode {
  id: string;
  type: string;
  version: number;
  props: Record<string, unknown>;
  content?: unknown[];
  children?: BlockNode[];
}

export interface EditorDocument {
  schemaVersion: number;
  documentId: string;
  blocks: BlockNode[];
  metadata?: Record<string, unknown>;
}
