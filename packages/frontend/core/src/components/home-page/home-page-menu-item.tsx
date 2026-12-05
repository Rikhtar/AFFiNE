// [custom] "Set as home page" / "Remove as home page" menu entry
import { MenuItem, toast } from '@affine/component';
import { HomePageService } from '@affine/core/modules/home-page';
import { HomeIcon } from '@blocksuite/icons/rc';
import { useLiveData, useService } from '@toeverything/infra';
import { useCallback } from 'react';

export const HomePageMenuItem = ({ docId }: { docId: string }) => {
  const homePageService = useService(HomePageService);
  const isHome = useLiveData(
    homePageService.homePageId$.map(id => id === docId)
  );

  const onToggle = useCallback(() => {
    if (isHome) {
      homePageService.setHomePage(undefined);
      toast('Home page removed, AFFiNE will open All docs');
    } else {
      homePageService.setHomePage(docId);
      toast('Set as home page');
    }
  }, [docId, homePageService, isHome]);

  return (
    <MenuItem
      prefixIcon={<HomeIcon />}
      data-testid="custom-home-page-menu-item"
      onClick={onToggle}
    >
      {isHome ? 'Remove as home page' : 'Set as home page'}
    </MenuItem>
  );
};
