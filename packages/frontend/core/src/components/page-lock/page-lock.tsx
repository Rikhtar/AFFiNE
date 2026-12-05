// [custom] Page lock UI: header button and menu item.
import { Button, MenuItem, toast, Tooltip } from '@affine/component';
import { PageLockService } from '@affine/core/modules/page-lock';
import { LockIcon, UnlockIcon } from '@blocksuite/icons/rc';
import { useLiveData, useService } from '@toeverything/infra';
import { useCallback, useEffect } from 'react';

/**
 * Shown in the page header of a locked page:
 * "Locked" (click = unlock while the page is open) or "Editing"
 * (click = lock again). Leaving the page locks it again.
 */
export const PageLockButton = ({ docId }: { docId: string }) => {
  const pageLockService = useService(PageLockService);
  const locked = useLiveData(pageLockService.locked$(docId));
  const unlockedForNow = useLiveData(pageLockService.isUnlockedForNow$(docId));

  // leaving the page (or switching to another one) locks it again
  useEffect(
    () => () => pageLockService.relock(docId),
    [docId, pageLockService]
  );

  const onUnlock = useCallback(() => {
    pageLockService.unlockForNow(docId);
    toast('Unlocked. It locks again when you leave the page.');
  }, [docId, pageLockService]);

  const onRelock = useCallback(() => {
    pageLockService.relock(docId);
  }, [docId, pageLockService]);

  if (!locked) return null;

  return unlockedForNow ? (
    <Tooltip content="Click to lock again">
      <Button
        variant="plain"
        prefix={<UnlockIcon />}
        onClick={onRelock}
        data-testid="custom-page-lock-button"
        data-locked="false"
      >
        Editing
      </Button>
    </Tooltip>
  ) : (
    <Tooltip content="This page is locked. Click to unlock and edit.">
      <Button
        variant="secondary"
        prefix={<LockIcon />}
        onClick={onUnlock}
        data-testid="custom-page-lock-button"
        data-locked="true"
      >
        Locked
      </Button>
    </Tooltip>
  );
};

/** "Lock page" / "Remove lock" for page menus. */
export const PageLockMenuItem = ({ docId }: { docId: string }) => {
  const pageLockService = useService(PageLockService);
  const locked = useLiveData(pageLockService.locked$(docId));

  const onToggle = useCallback(() => {
    pageLockService.setLocked(docId, !locked);
    toast(locked ? 'Lock removed' : 'Page locked');
  }, [docId, locked, pageLockService]);

  return (
    <MenuItem
      prefixIcon={locked ? <UnlockIcon /> : <LockIcon />}
      data-testid="custom-page-lock-menu-item"
      onClick={onToggle}
    >
      {locked ? 'Remove lock' : 'Lock page'}
    </MenuItem>
  );
};
