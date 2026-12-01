import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, FlatList, Pressable, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useContentDb } from '../content/ContentGate';
import { useLearnerDb } from '../../database/LearnerDb';
import { addNote, deleteNote, listAllNotes, listBookmarks, listNotesBySurah, toggleBookmark } from '../../database/bookmarkRepo';
import { findRootOccurrences, getAyahAlignment, getAyahPrefixWords, getAyahText, getAyat, getRootsForAyah, getTranslationAyat, listSurahs, listTranslations } from '../../content/contentRepo';
import { normalizeRootInput, wordsWithRoots } from '../../content/words';
import { useAppTheme } from '../../theme/ThemeContext';
import type { SqlDriver } from '../../database/driver';
import { ArabicText, Btn, Card, Empty, H, P, T } from '../../components/ui';

type Surah = { surah: number; ayat: number; name: string | null; place: string | null };
type Translation = { id: string; label: string };
type View_ = { kind: 'list' } | { kind: 'surah'; surah: number; ayah?: number; root?: string } | { kind: 'saved' };
type RootResult = { root: string; total: number; rows: { surah: number; ayah: number; word: number }[] } | { error: string } | null;
type Note = { id: number; ayah: number; body: string };

const surahLabel = (s: Surah | undefined, n: number) => (s?.name ? `${n}. ${s.name}` : `Surah ${n}`);
const LIST_PROPS = { initialNumToRender: 8, maxToRenderPerBatch: 8, windowSize: 7, removeClippedSubviews: true } as const;

export function Explorer() {
  const content = useContentDb();
  const [surahs, setSurahs] = useState<Surah[] | null>(null);
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [view, setView] = useState<View_>({ kind: 'list' });
  const params = useLocalSearchParams<{ root?: string }>();
  // Search state lives here so Back from a surah returns to the same results.
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<RootResult>(null);

  const search = useCallback(async (text: string) => {
    const root = normalizeRootInput(text);
    if (root === '') {
      setResult({ error: 'Type or paste the Arabic letters of a root. Tip: press and hold an Arabic root in a lesson to copy it, or tap "Find this root in the Quran" on a lesson card.' });
      return;
    }
    setResult({ root, ...(await findRootOccurrences(content, root)) });
  }, [content]);

  // Opened from a lesson card with a root: fill the box and search.
  useEffect(() => {
    if (params.root) { setQuery(params.root); search(params.root); }
  }, [params.root]);

  useEffect(() => {
    listSurahs(content).then(setSurahs);
    listTranslations(content).then(setTranslations);
  }, [content]);

  // The phone's back button returns to the surah list instead of leaving the Quran tab.
  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view.kind !== 'list') { setView({ kind: 'list' }); return true; }
      return false;
    });
    return () => sub.remove();
  }, [view.kind]));

  if (surahs === null) return <View style={{ padding: 20 }}><P muted>Loading...</P></View>;
  if (surahs.length === 0) return <View style={{ padding: 20 }}><Empty>The content database is empty.</Empty></View>;
  const back = () => setView({ kind: 'list' });
  if (view.kind === 'surah') return <SurahView key={`${view.surah}:${view.ayah ?? 0}`} content={content} surah={view.surah} focusAyah={view.ayah} highlightRoot={view.root} surahs={surahs} translations={translations} onBack={back} />;
  if (view.kind === 'saved') return <SavedView content={content} surahs={surahs} onBack={back} onOpen={(n) => setView({ kind: 'surah', surah: n })} />;
  return <SurahList surahs={surahs} query={query} setQuery={setQuery} result={result} search={search} onOpen={(n, ayah, root) => setView({ kind: 'surah', surah: n, ayah, root })} onSaved={() => setView({ kind: 'saved' })} />;
}

function SurahList({ surahs, query, setQuery, result, search, onOpen, onSaved }: { surahs: Surah[]; query: string; setQuery: (q: string) => void; result: RootResult; search: (q: string) => void; onOpen: (n: number, ayah?: number, root?: string) => void; onSaved: () => void }) {
  const router = useRouter();
  const { theme, fs } = useAppTheme();
  const byNumber = useMemo(() => new Map(surahs.map((s) => [s.surah, s])), [surahs]);

  const c = theme.colors;
  return (
    <FlatList
      {...LIST_PROPS}
      style={{ backgroundColor: c.bg }}
      data={surahs}
      keyExtractor={(s) => String(s.surah)}
      contentContainerStyle={{ padding: 20, gap: 8 }}
      ListHeaderComponent={
        <View style={{ gap: 10, marginBottom: 8 }}>
          <H>Quran Explorer</H>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}><Btn secondary label="Sources and licences" icon={<Ionicons name="document-text-outline" size={20} color={c.secondaryText} />} onPress={() => router.push('/attribution')} /></View>
            <View style={{ flex: 1 }}><Btn secondary label="Arabic typography test" icon={<Ionicons name="text-outline" size={20} color={c.secondaryText} />} onPress={() => router.push('/typography')} /></View>
          </View>
          <Btn secondary label="Bookmarks and notes" icon={<Ionicons name="bookmark-outline" size={20} color={c.secondaryText} />} onPress={onSaved} />
          <Card>
            <T bold>Find a root</T>
            <P muted>Type or paste the Arabic letters of a root.</P>
            <TextInput value={query} onChangeText={setQuery} onSubmitEditing={() => search(query)} placeholder="root letters" placeholderTextColor={c.muted}
              style={{ borderWidth: 1, borderColor: c.border, borderRadius: 8, padding: 10, fontSize: fs(22), textAlign: 'right', writingDirection: 'rtl', color: c.text, backgroundColor: c.bg }} />
            <Btn label="Find root" onPress={() => search(query)} />
            {result && 'error' in result ? <T color={c.danger}>{result.error}</T> : null}
            {result && 'total' in result ? (
              result.total === 0 ? <P muted>This root was not found in the corpus data.</P> : (
                <View style={{ gap: 6 }}>
                  <P>{result.total} word(s) with this root{result.total > result.rows.length ? ` (showing first ${result.rows.length})` : ''}. Tap one to open its ayah.</P>
                  {result.rows.map((r) => (
                    <Pressable key={`${r.surah}:${r.ayah}:${r.word}`} onPress={() => onOpen(r.surah, r.ayah, result.root)} style={{ paddingVertical: 4 }}>
                      <T color={c.primary}>{surahLabel(byNumber.get(r.surah), r.surah)}  -  ayah {r.ayah}, word {r.word}</T>
                    </Pressable>
                  ))}
                </View>
              )
            ) : null}
          </Card>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => onOpen(item.surah)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderRadius: 10, backgroundColor: c.secondaryBg }}>
          <View>
            <T bold color={c.secondaryText}>Surah {item.surah}</T>
            <T size={14} muted>{item.ayat} ayat{item.place ? `  -  ${item.place}` : ''}</T>
          </View>
          {item.name ? <T size={24} style={{ writingDirection: 'rtl' }}>{item.name}</T> : null}
        </Pressable>
      )}
    />
  );
}

function SurahView({ content, surah, focusAyah, highlightRoot, surahs, translations, onBack }: { content: SqlDriver; surah: number; focusAyah?: number; highlightRoot?: string; surahs: Surah[]; translations: Translation[]; onBack: () => void }) {
  const learner = useLearnerDb();
  const { theme } = useAppTheme();
  const info = surahs.find((s) => s.surah === surah);
  const [ayat, setAyat] = useState<{ ayah: number; text: string }[]>([]);
  const [translationId, setTranslationId] = useState<string | null>(null);
  const [trans, setTrans] = useState<Record<number, { text: string; footnotes: string }>>({});
  const [alignment, setAlignment] = useState<Record<number, boolean>>({});
  const [prefixes, setPrefixes] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState<Note[]>([]);
  const [showFootnotes, setShowFootnotes] = useState(false);
  const [showRoots, setShowRoots] = useState(highlightRoot !== undefined);
  const listRef = useRef<FlatList<{ ayah: number; text: string }>>(null);
  const c = theme.colors;

  const loadNotes = useCallback(() => listNotesBySurah(learner, surah).then(setNotes), [learner, surah]);
  // Arriving from a root search: jump to that ayah once the list is ready.
  useEffect(() => {
    if (focusAyah && ayat.length > 0) setTimeout(() => listRef.current?.scrollToIndex({ index: focusAyah - 1, animated: false, viewPosition: 0.05 }), 50);
  }, [focusAyah, ayat.length]);
  useEffect(() => { getAyat(content, surah).then(setAyat); getAyahAlignment(content, surah).then(setAlignment); getAyahPrefixWords(content, surah).then(setPrefixes); }, [surah]);
  useEffect(() => { listBookmarks(learner).then((rows) => setMarked(new Set(rows.filter((r) => r.surah === surah).map((r) => r.ayah)))); loadNotes(); }, [surah]);
  useEffect(() => {
    if (!translationId) { setTrans({}); return; }
    getTranslationAyat(content, translationId, surah).then((rows) => {
      const m: Record<number, { text: string; footnotes: string }> = {};
      for (const r of rows) m[r.ayah] = { text: r.text, footnotes: r.footnotes };
      setTrans(m);
    });
  }, [translationId, surah]);

  async function toggle(ayah: number) {
    const on = await toggleBookmark(learner, surah, ayah, Date.now());
    setMarked((prev) => { const n = new Set(prev); if (on) n.add(ayah); else n.delete(ayah); return n; });
  }
  const notesByAyah = useMemo(() => {
    const m = new Map<number, Note[]>();
    for (const n of notes) m.set(n.ayah, [...(m.get(n.ayah) ?? []), n]);
    return m;
  }, [notes]);

  return (
    <FlatList
      ref={listRef}
      {...LIST_PROPS}
      removeClippedSubviews={false}
      onScrollToIndexFailed={(info) => {
        listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
        setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, animated: false, viewPosition: 0.05 }), 300);
      }}
      style={{ backgroundColor: c.bg }}
      data={ayat}
      keyExtractor={(a) => String(a.ayah)}
      contentContainerStyle={{ padding: 20, gap: 14 }}
      ListHeaderComponent={
        <View style={{ gap: 8, marginBottom: 8 }}>
          <Btn secondary label="< All surahs" onPress={onBack} />
          <H>{surahLabel(info, surah)}</H>
          <P muted>Translation</P>
          <Btn secondary={translationId !== null} label="None" onPress={() => setTranslationId(null)} />
          {translations.map((t) => <Btn key={t.id} secondary={translationId !== t.id} label={t.label} onPress={() => setTranslationId(t.id)} />)}
          <Btn secondary={!showFootnotes} label={showFootnotes ? 'Footnotes: on' : 'Footnotes: off'} onPress={() => setShowFootnotes(!showFootnotes)} />
          <Btn secondary={!showRoots} label={showRoots ? 'Roots: on' : 'Roots: off'} onPress={() => setShowRoots(!showRoots)} />
        </View>
      }
      renderItem={({ item }) => (
        <View style={{ gap: 6, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: c.border, ...(item.ayah === focusAyah ? { backgroundColor: c.secondaryBg, borderRadius: 10, padding: 8 } : {}) }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T size={14} muted={item.ayah !== focusAyah} bold={item.ayah === focusAyah} color={item.ayah === focusAyah ? c.secondaryText : undefined}>{surah}:{item.ayah}{item.ayah === focusAyah ? '  (your search result)' : ''}</T>
            <Pressable onPress={() => toggle(item.ayah)} accessibilityLabel="Bookmark"><Ionicons name={marked.has(item.ayah) ? 'bookmark' : 'bookmark-outline'} size={26} color={c.primary} /></Pressable>
          </View>
          {showRoots ? <AyahWords content={content} surah={surah} ayah={item.ayah} text={item.text} aligned={alignment[item.ayah] === true} prefix={prefixes[item.ayah] ?? 0} highlightRoot={highlightRoot} /> : <ArabicText size={30}>{item.text}</ArabicText>}
          {translationId && trans[item.ayah] ? <P>{trans[item.ayah].text}</P> : null}
          {showFootnotes && trans[item.ayah]?.footnotes ? <P muted>{trans[item.ayah].footnotes}</P> : null}
          <AyahNotes surah={surah} ayah={item.ayah} notes={notesByAyah.get(item.ayah) ?? []} onChanged={loadNotes} />
        </View>
      )}
    />
  );
}

function AyahWords({ content, surah, ayah, text, aligned, prefix, highlightRoot }: { content: SqlDriver; surah: number; ayah: number; text: string; aligned: boolean; prefix: number; highlightRoot?: string }) {
  const { theme } = useAppTheme();
  const [roots, setRoots] = useState<{ word: number; root: string }[] | null>(null);
  useEffect(() => { getRootsForAyah(content, surah, ayah).then(setRoots); }, [surah, ayah]);
  if (roots === null) return <ArabicText size={30}>{text}</ArabicText>;
  const words = wordsWithRoots(text, roots, aligned, prefix);
  if (words) {
    return (
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 12 }}>
        {words.map((w, k) => (
          <View key={k} style={{ alignItems: 'center', borderRadius: 8, paddingHorizontal: 4, backgroundColor: highlightRoot && w.root === highlightRoot ? theme.colors.secondaryBg : 'transparent', borderWidth: highlightRoot && w.root === highlightRoot ? 1 : 0, borderColor: theme.colors.primary }}>
            <ArabicText size={30} center>{w.text}</ArabicText>
            <T size={18} bold={!!highlightRoot && w.root === highlightRoot} color={w.root ? theme.colors.primary : theme.colors.border}>{w.index === 0 ? ' ' : w.root ?? '-'}</T>
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={{ gap: 4 }}>
      <ArabicText size={30}>{text}</ArabicText>
      <P muted>Word positions could not be matched for this ayah. Roots by word number:</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {roots.length === 0 ? <P muted>none listed</P> : roots.map((r) => <T key={r.word} size={18}>{r.word}: {r.root}</T>)}
      </View>
    </View>
  );
}

function AyahNotes({ surah, ayah, notes, onChanged }: { surah: number; ayah: number; notes: Note[]; onChanged: () => void }) {
  const learner = useLearnerDb();
  const { theme, fs } = useAppTheme();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={() => setOpen(!open)}><T color={theme.colors.primary}>{open ? 'Hide notes' : `Notes (${notes.length})`}</T></Pressable>
      {open ? (
        <View style={{ gap: 6 }}>
          {notes.map((n) => (
            <View key={n.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <T size={15} style={{ flex: 1 }}>{n.body}</T>
              <Pressable onPress={async () => { await deleteNote(learner, n.id); onChanged(); }}><T color={theme.colors.danger}>Delete</T></Pressable>
            </View>
          ))}
          <TextInput value={draft} onChangeText={setDraft} placeholder="Write a note" placeholderTextColor={theme.colors.muted} multiline
            style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, padding: 8, fontSize: fs(16), color: theme.colors.text, backgroundColor: theme.colors.bg }} />
          <Btn secondary label="Add note" onPress={async () => { try { await addNote(learner, surah, ayah, draft, Date.now()); setDraft(''); onChanged(); } catch { /* blank note ignored */ } }} />
        </View>
      ) : null}
    </View>
  );
}

function SavedView({ content, surahs, onBack, onOpen }: { content: SqlDriver; surahs: Surah[]; onBack: () => void; onOpen: (n: number) => void }) {
  const learner = useLearnerDb();
  const { theme } = useAppTheme();
  const byNumber = useMemo(() => new Map(surahs.map((s) => [s.surah, s])), [surahs]);
  const [bookmarks, setBookmarks] = useState<{ surah: number; ayah: number; text: string }[]>([]);
  const [notes, setNotes] = useState<{ id: number; surah: number; ayah: number; body: string }[]>([]);
  useEffect(() => {
    (async () => {
      const withText = [];
      for (const x of await listBookmarks(learner)) withText.push({ surah: x.surah, ayah: x.ayah, text: (await getAyahText(content, x.surah, x.ayah))?.text ?? '' });
      setBookmarks(withText);
      setNotes(await listAllNotes(learner));
    })();
  }, []);
  const data = [...bookmarks.map((b) => ({ key: `b${b.surah}:${b.ayah}`, kind: 'b' as const, ...b })), ...notes.map((n) => ({ key: `n${n.id}`, kind: 'n' as const, ...n }))];
  return (
    <FlatList
      {...LIST_PROPS}
      style={{ backgroundColor: theme.colors.bg }}
      data={data}
      keyExtractor={(i) => i.key}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      ListHeaderComponent={<View style={{ gap: 8 }}><Btn secondary label="< All surahs" onPress={onBack} /><H>Bookmarks and notes</H>{data.length === 0 ? <Empty>Nothing saved yet. Tap the bookmark icon on an ayah or add a note.</Empty> : null}</View>}
      renderItem={({ item }) => (
        <Pressable onPress={() => onOpen(item.surah)}>
          <Card>
            <T size={14} muted>{item.kind === 'b' ? 'Bookmark  ' : 'Note  '}{surahLabel(byNumber.get(item.surah), item.surah)}:{item.ayah}</T>
            {item.kind === 'b' ? <ArabicText size={24}>{item.text}</ArabicText> : <P>{item.body}</P>}
          </Card>
        </Pressable>
      )}
    />
  );
}
