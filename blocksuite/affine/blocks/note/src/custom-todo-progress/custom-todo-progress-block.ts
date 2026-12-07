// [custom] "/progress" block: "6/10 Todo", a bar and 60%, counted live from
// every to-do on this page (subpages are not counted).
import type { CustomTodoProgressBlockModel } from '@blocksuite/affine-model';
import {
  renderTodoProgress,
  type TodoProgress,
  watchStoreTodoProgress,
} from '@blocksuite/affine-shared/utils';
import { BlockComponent } from '@blocksuite/std';
import { css, html } from 'lit';
import { state } from 'lit/decorators.js';

export class CustomTodoProgressBlockComponent extends BlockComponent<CustomTodoProgressBlockModel> {
  static override styles = css`
    affine-custom-todo-progress {
      display: block;
      margin: 8px 0;
    }
    .affine-custom-todo-progress-container {
      padding: 14px 16px;
      border: 1px solid var(--affine-border-color);
      border-radius: 10px;
      background: var(--affine-background-primary-color);
      user-select: none;
    }
  `;

  @state()
  accessor progress: TodoProgress | null = null;

  override connectedCallback() {
    super.connectedCallback();
    this.disposables.add(
      watchStoreTodoProgress(this.store, progress => {
        this.progress = progress;
      })
    );
  }

  override renderBlock() {
    return html`<div
      class="affine-custom-todo-progress-container"
      contenteditable="false"
    >
      ${renderTodoProgress(this.progress, 'full', { showEmpty: true })}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'affine-custom-todo-progress': CustomTodoProgressBlockComponent;
  }
}
