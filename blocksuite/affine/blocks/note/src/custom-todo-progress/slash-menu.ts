// [custom] "/progress" in the slash menu
import { CUSTOM_TODO_PROGRESS_FLAVOUR } from '@blocksuite/affine-model';
import { type SlashMenuConfig } from '@blocksuite/affine-widget-slash-menu';
import { ProgressIcon } from '@blocksuite/icons/lit';

export const customTodoProgressSlashMenuConfig: SlashMenuConfig = {
  items: [
    {
      name: 'To-do Progress',
      description: 'Progress bar of the to-dos on this page.',
      icon: ProgressIcon(),
      searchAlias: ['progress', 'todo progress', 'checklist', 'tasks', 'bar'],
      group: '0_Basic@11',
      when: ({ model }) => {
        const parent = model.store.getParent(model);
        return (
          !!parent &&
          model.store.schema.isValid(
            CUSTOM_TODO_PROGRESS_FLAVOUR,
            parent.flavour
          )
        );
      },
      action: ({ model }) => {
        const { store } = model;
        const parent = store.getParent(model);
        if (!parent) return;
        const index = parent.children.indexOf(model);
        if (index === -1) return;
        store.captureSync();
        // an empty line where "/progress" was typed becomes the progress block
        const text = (model.props as { text?: { length: number } }).text;
        const replace = model.flavour === 'affine:paragraph' && !text?.length;
        store.addBlock(CUSTOM_TODO_PROGRESS_FLAVOUR, {}, parent, index + 1);
        if (replace) store.deleteBlock(model);
      },
    },
  ],
};
