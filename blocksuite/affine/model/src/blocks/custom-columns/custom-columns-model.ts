// [custom] Two-column layout block.
//   affine:custom-columns  (sits in a page, holds exactly two columns)
//     affine:custom-column (holds normal content: text, lists, images...)
// Named "custom-" so it can't clash if AFFiNE ever adds its own columns.
import {
  BlockModel,
  BlockSchemaExtension,
  defineBlockSchema,
} from '@blocksuite/store';

import type { BlockMeta } from '../../utils/types';

export type CustomColumnsProps = BlockMeta;
export type CustomColumnProps = BlockMeta;

export const CUSTOM_COLUMNS_FLAVOUR = 'affine:custom-columns';
export const CUSTOM_COLUMN_FLAVOUR = 'affine:custom-column';

export const CustomColumnsBlockSchema = defineBlockSchema({
  flavour: CUSTOM_COLUMNS_FLAVOUR,
  props: (): CustomColumnsProps => ({
    'meta:createdAt': undefined,
    'meta:updatedAt': undefined,
    'meta:createdBy': undefined,
    'meta:updatedBy': undefined,
  }),
  metadata: {
    version: 1,
    role: 'content',
    parent: ['affine:note'],
    children: [CUSTOM_COLUMN_FLAVOUR],
  },
  toModel: () => new CustomColumnsBlockModel(),
});

export const CustomColumnBlockSchema = defineBlockSchema({
  flavour: CUSTOM_COLUMN_FLAVOUR,
  props: (): CustomColumnProps => ({
    'meta:createdAt': undefined,
    'meta:updatedAt': undefined,
    'meta:createdBy': undefined,
    'meta:updatedBy': undefined,
  }),
  metadata: {
    version: 1,
    role: 'hub',
    parent: [CUSTOM_COLUMNS_FLAVOUR],
    children: ['@content', 'affine:database', 'affine:callout'],
  },
  toModel: () => new CustomColumnBlockModel(),
});

export class CustomColumnsBlockModel extends BlockModel<CustomColumnsProps> {}
export class CustomColumnBlockModel extends BlockModel<CustomColumnProps> {}

export const CustomColumnsBlockSchemaExtension = BlockSchemaExtension(
  CustomColumnsBlockSchema
);
export const CustomColumnBlockSchemaExtension = BlockSchemaExtension(
  CustomColumnBlockSchema
);
