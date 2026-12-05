// [custom] "/home": opens the page chosen as home page, or "All docs" when
// none is set (or it was deleted). This is where AFFiNE starts.
import { HomePageService } from '@affine/core/modules/home-page';
import { WorkbenchService } from '@affine/core/modules/workbench';
import { useLiveData, useServices } from '@toeverything/infra';
import { useEffect } from 'react';

export const Component = () => {
  const { homePageService, workbenchService } = useServices({
    HomePageService,
    WorkbenchService,
  });
  const isLoading = useLiveData(homePageService.isLoading$);
  const homePageId = useLiveData(homePageService.homePageId$);

  useEffect(() => {
    if (isLoading) return;
    const workbench = workbenchService.workbench;
    if (homePageId) {
      workbench.openDoc(homePageId, { replaceHistory: true });
    } else {
      workbench.openAll({ replaceHistory: true });
    }
  }, [homePageId, isLoading, workbenchService]);

  return null;
};
