// [custom] Keyboard rules inside columns: Backspace at the start of a
// column (and Delete at its end) must not merge text into the other column
// or into the text above/below the columns.
import {
  CUSTOM_COLUMN_FLAVOUR,
  ParagraphBlockModel,
} from '@blocksuite/affine-model';
import { focusTextModel } from '@blocksuite/affine-rich-text';
import { matchModels } from '@blocksuite/affine-shared/utils';
import { KeymapExtension, TextSelection } from '@blocksuite/std';

export const CustomColumnsKeymapExtension = KeymapExtension(std => {
  const getContext = () => {
    const text = std.selection.find(TextSelection);
    if (!text || !text.isCollapsed()) return null;
    const model = std.store.getBlock(text.from.blockId)?.model;
    if (!model) return null;
    const column = std.store.getParent(model);
    if (!column || column.flavour !== CUSTOM_COLUMN_FLAVOUR) return null;
    return { text, model, column };
  };

  return {
    Backspace: ctx => {
      const c = getContext();
      if (!c || c.text.from.index !== 0) return false;
      if (c.column.children[0] !== c.model) return false;
      // headings / quotes first turn into plain text (AFFiNE's normal rule)
      if (
        !matchModels(c.model, [ParagraphBlockModel]) ||
        c.model.props.type !== 'text'
      ) {
        return false;
      }
      ctx.get('keyboardState').raw.preventDefault();
      // an empty first line with more lines below: just remove it
      const length = c.model.props.text?.length ?? 0;
      const next = c.column.children[1];
      if (length === 0 && next) {
        std.store.deleteBlock(c.model);
        focusTextModel(std, next.id, 0);
      }
      return true;
    },
    Delete: ctx => {
      const c = getContext();
      if (!c) return false;
      const length =
        (c.model.props as { text?: { length: number } }).text?.length ?? 0;
      if (c.text.from.index !== length) return false;
      if (c.column.children.at(-1) !== c.model) return false;
      ctx.get('keyboardState').raw.preventDefault();
      return true;
    },
  };
});
