// [custom] "In Home page" label in All docs: shown on every page that is
// inside the workspace's home page (at any depth). Pages without it aren't
// in Home. See modules/page-inside.
import { type DocRecord } from '@affine/core/modules/doc';
import { DocDisplayMetaService } from '@affine/core/modules/doc-display-meta';
import { HomePageService } from '@affine/core/modules/home-page';
import { PageInsideService } from '@affine/core/modules/page-inside';
import { useLiveData, useService } from '@toeverything/infra';

import { StackProperty } from '../explorer/docs-view/stack-property';
import * as styles from './inside-page.css';

const HomeIcon = ({ id }: { id: string }) => {
  const docDisplayMetaService = useService(DocDisplayMetaService);
  const Icon = useLiveData(docDisplayMetaService.icon$(id));
  return <Icon />;
};

const HomeTitle = ({ id }: { id: string }) => {
  const docDisplayMetaService = useService(DocDisplayMetaService);
  return useLiveData(docDisplayMetaService.title$(id));
};

export const InsideHomeDocListProperty = ({ doc }: { doc: DocRecord }) => {
  const homeId = useLiveData(useService(HomePageService).homePageId$);
  const insideHome = useLiveData(useService(PageInsideService).insideHomePage$);

  if (!homeId || !insideHome.has(doc.id)) return null;

  return (
    <StackProperty icon={<HomeIcon id={homeId} />}>
      <span
        data-testid="inside-home-label"
        title="This page is inside your home page"
      >
        <span className={styles.labelPrefix}>in </span>
        <HomeTitle id={homeId} />
      </span>
    </StackProperty>
  );
};
