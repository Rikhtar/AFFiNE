// [custom] Two-column layout: the container shows its two columns side by
// side (stacked on narrow screens); each column shows its content blocks.
import {
  CUSTOM_COLUMN_FLAVOUR,
  type CustomColumnBlockModel,
  type CustomColumnsBlockModel,
} from '@blocksuite/affine-model';
import { focusBlockEnd } from '@blocksuite/affine-shared/commands';
import { BlockComponent } from '@blocksuite/std';
import { css, html, nothing } from 'lit';

export class CustomColumnsBlockComponent extends BlockComponent<CustomColumnsBlockModel> {
  static override styles = css`
    affine-custom-columns {
      display: block;
      container-type: inline-size;
      margin: 8px 0;
    }
    .affine-custom-columns-container {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }
    /* narrow screens: one column under the other */
    @container (max-width: 520px) {
      .affine-custom-columns-container {
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }
    }
  `;

  override renderBlock() {
    return html`<div class="affine-custom-columns-container">
      ${this.renderChildren(
        this.model,
        child => child.flavour === CUSTOM_COLUMN_FLAVOUR
      )}
    </div>`;
  }
}

export class CustomColumnBlockComponent extends BlockComponent<CustomColumnBlockModel> {
  static override styles = css`
    affine-custom-column {
      display: block;
      min-width: 0;
    }
    .affine-custom-column-container {
      display: flow-root;
      min-height: 32px;
      border-radius: 4px;
    }
    .affine-custom-column-empty {
      display: flex;
      align-items: center;
      min-height: 32px;
      padding: 0 8px;
      border: 1px dashed var(--affine-border-color);
      border-radius: 4px;
      color: var(--affine-placeholder-color);
      font-size: 14px;
      cursor: text;
      user-select: none;
    }
  `;

  /** Empty column: click to start typing in it. */
  private readonly _addParagraph = () => {
    if (this.store.readonly) return;
    const id = this.store.addBlock('affine:paragraph', {}, this.model);
    this.std.host.updateComplete
      .then(() => {
        const block = this.std.view.getBlock(id);
        if (block) {
          this.std.command.exec(focusBlockEnd, { focusBlock: block });
        }
      })
      .catch(console.error);
  };

  override renderBlock() {
    const empty = this.model.children.length === 0;
    return html`<div class="affine-custom-column-container">
      ${
        empty
          ? this.store.readonly
            ? nothing
            : html`<div
                class="affine-custom-column-empty"
                data-testid="custom-column-empty"
                @click=${this._addParagraph}
              >
                Click to write here
              </div>`
          : this.renderChildren(this.model)
      }
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'affine-custom-columns': CustomColumnsBlockComponent;
    'affine-custom-column': CustomColumnBlockComponent;
  }
}
