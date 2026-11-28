import { ReactNode, Suspense, useMemo } from 'react';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { contentAssetId, contentVersion } from '../../content/contentAsset';
import { expoDriver } from '../../database/expoDriver';
import type { SqlDriver } from '../../database/driver';
import { Empty, H, P, Page } from '../../components/ui';

// Opens the bundled content database for everything inside. Shows a clear message if none was built.
export function ContentGate({ title, children }: { title: string; children: ReactNode }) {
  if (contentAssetId === null || contentVersion === null) {
    return (
      <Page>
        <H>{title}</H>
        <Empty>Content has not been added yet. On your computer run npm run update, then rebuild the app (see README.md).</Empty>
      </Page>
    );
  }
  // New file name per build so a rebuilt content.db replaces the old copy on the phone.
  return (
    <Suspense fallback={<Page><P muted>Preparing data (first start can take a few seconds)...</P></Page>}>
      <SQLiteProvider databaseName={`content-${contentVersion}.db`} assetSource={{ assetId: contentAssetId }} options={{ useNewConnection: true }} useSuspense>
        {children}
      </SQLiteProvider>
    </Suspense>
  );
}

export function useContentDb(): SqlDriver {
  const sqlite = useSQLiteContext();
  return useMemo(() => expoDriver(sqlite), [sqlite]);
}
