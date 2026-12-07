import {
  type ViewExtensionContext,
  ViewExtensionProvider,
} from '@blocksuite/affine-ext-loader';
import {
  CUSTOM_COLUMN_FLAVOUR,
  CUSTOM_COLUMNS_FLAVOUR,
  CUSTOM_TODO_PROGRESS_FLAVOUR,
  NoteBlockSchema,
} from '@blocksuite/affine-model';
import { SlashMenuConfigExtension } from '@blocksuite/affine-widget-slash-menu';
import { BlockViewExtension, FlavourExtension } from '@blocksuite/std';
import { literal } from 'lit/static-html.js';

import { NoteSlashMenuConfigExtension } from './configs/slash-menu';
import { createBuiltinToolbarConfigExtension } from './configs/toolbar';
import { CustomColumnsKeymapExtension } from './custom-columns/keymap';
import { customColumnsSlashMenuConfig } from './custom-columns/slash-menu';
import { customTodoProgressSlashMenuConfig } from './custom-todo-progress/slash-menu';
import { EdgelessClipboardNoteConfig } from './edgeless-clipboard-config';
import { effects } from './effects';
import { EdgelessNoteInteraction } from './note-edgeless-block';
import { NoteKeymapExtension } from './note-keymap';

const flavour = NoteBlockSchema.model.flavour;

export class NoteViewExtension extends ViewExtensionProvider {
  override name = 'affine-note-block';

  override effect() {
    super.effect();
    effects();
  }

  override setup(context: ViewExtensionContext) {
    super.setup(context);
    context.register([
      FlavourExtension(flavour),
      NoteSlashMenuConfigExtension,
      NoteKeymapExtension,
      // [custom] to-do progress block
      FlavourExtension(CUSTOM_TODO_PROGRESS_FLAVOUR),
      BlockViewExtension(
        CUSTOM_TODO_PROGRESS_FLAVOUR,
        literal`affine-custom-todo-progress`
      ),
      SlashMenuConfigExtension(
        CUSTOM_TODO_PROGRESS_FLAVOUR,
        customTodoProgressSlashMenuConfig
      ),
      // [custom] two-column layout
      CustomColumnsKeymapExtension,
      FlavourExtension(CUSTOM_COLUMNS_FLAVOUR),
      FlavourExtension(CUSTOM_COLUMN_FLAVOUR),
      BlockViewExtension(
        CUSTOM_COLUMNS_FLAVOUR,
        literal`affine-custom-columns`
      ),
      BlockViewExtension(CUSTOM_COLUMN_FLAVOUR, literal`affine-custom-column`),
      SlashMenuConfigExtension(
        CUSTOM_COLUMNS_FLAVOUR,
        customColumnsSlashMenuConfig
      ),
    ]);

    const isEdgeless = this.isEdgeless(context.scope);

    if (isEdgeless) {
      context.register(
        BlockViewExtension(flavour, literal`affine-edgeless-note`)
      );
      context.register(createBuiltinToolbarConfigExtension(flavour));
      context.register(EdgelessClipboardNoteConfig);
      context.register(EdgelessNoteInteraction);
    } else {
      context.register(BlockViewExtension(flavour, literal`affine-note`));
    }
  }
}
