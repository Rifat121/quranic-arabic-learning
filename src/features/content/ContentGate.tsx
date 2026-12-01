import { createContext, ReactNode, Suspense, useContext, useEffect, useMemo } from 'react';
import { Directory, File, Paths } from 'expo-file-system';
import { View } from 'react-native';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { contentAssetId, contentVersion } from '../../content/contentAsset';
import { expoDriver } from '../../database/expoDriver';
import type { SqlDriver } from '../../database/driver';
import { useAppTheme } from '../../theme/ThemeContext';
import { Empty, H, P, Page } from '../../components/ui';

// One content connection for the whole app, opened once at start (no reopening per screen).
const ContentCtx = createContext<SqlDriver | null>(null);

// Each app build uses its own content-<version>.db. Delete the copies left by older builds (about the size of one content file each).
function removeOldContentCopies(currentName: string) {
  try {
    const dir = new Directory(Paths.document, 'SQLite');
    for (const item of dir.list()) {
      if (item instanceof File && /^content-\d+\.db(-wal|-shm|-journal)?$/.test(item.name) && !item.name.startsWith(currentName)) item.delete();
    }
  } catch {
    // Cleanup is best effort; the app works without it.
  }
}

function Capture({ children }: { children: ReactNode }) {
  const sqlite = useSQLiteContext();
  const driver = useMemo(() => expoDriver(sqlite), [sqlite]);
  useEffect(() => { removeOldContentCopies(`content-${contentVersion}.db`); }, []);
  return <ContentCtx.Provider value={driver}>{children}</ContentCtx.Provider>;
}

function Loading() {
  const { theme } = useAppTheme();
  return <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: 24, justifyContent: 'center' }}><P muted>Preparing data. The first start after an update can take a few seconds...</P></View>;
}

export function ContentProvider({ children }: { children: ReactNode }) {
  if (contentAssetId === null || contentVersion === null) return <ContentCtx.Provider value={null}>{children}</ContentCtx.Provider>;
  // New file name per build so a rebuilt content.db replaces the old copy on the phone.
  return (
    <Suspense fallback={<Loading />}>
      <SQLiteProvider databaseName={`content-${contentVersion}.db`} assetSource={{ assetId: contentAssetId }} options={{ useNewConnection: true }} useSuspense>
        <Capture>{children}</Capture>
      </SQLiteProvider>
    </Suspense>
  );
}

// Shows a clear message if no content database was built.
export function ContentGate({ title, children }: { title: string; children: ReactNode }) {
  const c = useContext(ContentCtx);
  if (!c) {
    return (
      <Page>
        <H>{title}</H>
        <Empty>Content has not been added yet. On your computer run npm run update, then rebuild the app (see README.md).</Empty>
      </Page>
    );
  }
  return <>{children}</>;
}

export function useContentDb(): SqlDriver {
  const c = useContext(ContentCtx);
  if (!c) throw new Error('Content database is not available.');
  return c;
}
