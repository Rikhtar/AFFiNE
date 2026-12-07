// [custom] "/progress" block: shows how many to-dos on the page are done.
// Stores nothing — the numbers are counted live from the page's to-dos.
import {
  BlockModel,
  BlockSchemaExtension,
  defineBlockSchema,
} from '@blocksuite/store';

import type { BlockMeta } from '../../utils/types';

export type CustomTodoProgressProps = BlockMeta;

export const CUSTOM_TODO_PROGRESS_FLAVOUR = 'affine:custom-todo-progress';

export const CustomTodoProgressBlockSchema = defineBlockSchema({
  flavour: CUSTOM_TODO_PROGRESS_FLAVOUR,
  props: (): CustomTodoProgressProps => ({
    'meta:createdAt': undefined,
    'meta:updatedAt': undefined,
    'meta:createdBy': undefined,
    'meta:updatedBy': undefined,
  }),
  metadata: {
    version: 1,
    role: 'content',
    parent: ['affine:note', 'affine:custom-column'],
    children: [],
  },
  toModel: () => new CustomTodoProgressBlockModel(),
});

export class CustomTodoProgressBlockModel extends BlockModel<CustomTodoProgressProps> {}

export const CustomTodoProgressBlockSchemaExtension = BlockSchemaExtension(
  CustomTodoProgressBlockSchema
);
