// [custom] "/2 columns" in the slash menu
import {
  CUSTOM_COLUMN_FLAVOUR,
  CUSTOM_COLUMNS_FLAVOUR,
} from '@blocksuite/affine-model';
import { focusBlockEnd } from '@blocksuite/affine-shared/commands';
import { type SlashMenuConfig } from '@blocksuite/affine-widget-slash-menu';
import { LayoutIcon } from '@blocksuite/icons/lit';

export const customColumnsSlashMenuConfig: SlashMenuConfig = {
  items: [
    {
      name: '2 Columns',
      description: 'Put content side by side.',
      icon: LayoutIcon(),
      searchAlias: ['columns', 'column', 'two columns', 'layout', 'side'],
      group: '0_Basic@10',
      // only directly in a page (not inside lists, callouts or columns)
      when: ({ model }) => {
        const parent = model.store.getParent(model);
        return (
          !!parent &&
          model.store.schema.isValid(CUSTOM_COLUMNS_FLAVOUR, parent.flavour)
        );
      },
      action: ({ model, std }) => {
        const { store } = model;
        const parent = store.getParent(model);
        if (!parent) return;
        const index = parent.children.indexOf(model);
        if (index === -1) return;

        store.captureSync();
        const columnsId = store.addBlock(
          CUSTOM_COLUMNS_FLAVOUR,
          {},
          parent,
          index + 1
        );
        const left = store.addBlock(CUSTOM_COLUMN_FLAVOUR, {}, columnsId);
        const right = store.addBlock(CUSTOM_COLUMN_FLAVOUR, {}, columnsId);
        const firstParagraph = store.addBlock('affine:paragraph', {}, left);
        store.addBlock('affine:paragraph', {}, right);

        std.host.updateComplete
          .then(() => {
            const block = std.view.getBlock(firstParagraph);
            if (!block) return;
            std.command.exec(focusBlockEnd, { focusBlock: block });
          })
          .catch(console.error);
      },
    },
  ],
};
