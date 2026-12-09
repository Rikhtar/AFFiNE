// [custom] Page ⋯ menu switch: show the to-do progress bar on links and
// page cards that point to this page (off by default).
import { MenuItem, toast } from '@affine/component';
import { DocsService } from '@affine/core/modules/doc';
import { ProgressIcon } from '@blocksuite/icons/rc';
import { LiveData, useLiveData, useService } from '@toeverything/infra';
import { useCallback, useMemo } from 'react';

export const TodoProgressMenuItem = ({ docId }: { docId: string }) => {
  const docsService = useService(DocsService);
  const record = useLiveData(docsService.list.doc$(docId));
  const shown = useLiveData(
    useMemo(
      () =>
        record
          ? record.meta$.map(meta => !!meta.customTodoProgress)
          : new LiveData(false),
      [record]
    )
  );

  const onToggle = useCallback(() => {
    if (!record) return;
    record.setMeta({ customTodoProgress: !shown });
    toast(
      shown
        ? 'To-do progress hidden on links to this page'
        : 'To-do progress shown on links to this page'
    );
  }, [record, shown]);

  if (!record) return null;
  return (
    <MenuItem
      prefixIcon={<ProgressIcon />}
      data-testid="custom-todo-progress-menu-item"
      onClick={onToggle}
    >
      {shown ? 'Hide to-do progress' : 'Show to-do progress'}
    </MenuItem>
  );
};
