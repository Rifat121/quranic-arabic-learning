import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { expoDriver } from '../../database/expoDriver';
import { useLearnerDb } from '../../database/LearnerDb';
import { addNote, deleteNote, listAllNotes, listBookmarks, listNotesForAyah, toggleBookmark } from '../../database/bookmarkRepo';
import { findRootOccurrences, getAyahAlignment, getAyahPrefixWords, getAyahText, getAyat, getRootsForAyah, getTranslationAyat, listSurahs, listTranslations } from '../../content/contentRepo';
import { normalizeRootInput, wordsWithRoots } from '../../content/words';
import { ArabicText, Btn, Empty, H, P } from '../../components/ui';

type Content = ReturnType<typeof expoDriver>;
type Surah = { surah: number; ayat: number; name: string | null; place: string | null };
type Translation = { id: string; label: string };
type View_ = { kind: 'list' } | { kind: 'surah'; surah: number } | { kind: 'saved' };

const surahLabel = (s: Surah | undefined, n: number) => (s?.name ? `${n}. ${s.name}` : `Surah ${n}`);

export function Explorer() {
  const sqlite = useSQLiteContext();
  const content = useMemo(() => expoDriver(sqlite), [sqlite]);
  const [surahs, setSurahs] = useState<Surah[] | null>(null);
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [view, setView] = useState<View_>({ kind: 'list' });

  useEffect(() => {
    listSurahs(content).then(setSurahs);
    listTranslations(content).then(setTranslations);
  }, [content]);

  if (surahs === null) return <P muted>Loading...</P>;
  if (surahs.length === 0) return <Empty>The content database is empty.</Empty>;
  if (view.kind === 'surah') return <SurahView content={content} surah={view.surah} surahs={surahs} translations={translations} onBack={() => setView({ kind: 'list' })} />;
  if (view.kind === 'saved') return <SavedView content={content} surahs={surahs} onBack={() => setView({ kind: 'list' })} onOpen={(n) => setView({ kind: 'surah', surah: n })} />;
  return <SurahList content={content} surahs={surahs} onOpen={(n) => setView({ kind: 'surah', surah: n })} onSaved={() => setView({ kind: 'saved' })} />;
}

function SurahList({ content, surahs, onOpen, onSaved }: { content: Content; surahs: Surah[]; onOpen: (n: number) => void; onSaved: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ root: string; total: number; rows: { surah: number; ayah: number; word: number }[] } | null>(null);
  const byNumber = useMemo(() => new Map(surahs.map((s) => [s.surah, s])), [surahs]);

  async function search() {
    const root = normalizeRootInput(query);
    if (root === '') { setResult(null); return; }
    setResult({ root, ...(await findRootOccurrences(content, root)) });
  }

  return (
    <FlatList
      data={surahs}
      keyExtractor={(s) => String(s.surah)}
      contentContainerStyle={{ padding: 20, gap: 8 }}
      ListHeaderComponent={
        <View style={{ gap: 8, marginBottom: 8 }}>
          <H>Quran Explorer</H>
          <Btn secondary label="Bookmarks and notes" onPress={onSaved} />
          <P muted>Find a root (type its Arabic letters)</P>
          <TextInput value={query} onChangeText={setQuery} onSubmitEditing={search} placeholder="root letters" style={{ borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 10, fontSize: 22, textAlign: 'right', writingDirection: 'rtl' }} />
          <Btn secondary label="Find root" onPress={search} />
          {result ? (
            result.total === 0 ? <P muted>This root was not found in the corpus data.</P> : (
              <View style={{ gap: 6 }}>
                <P>{result.total} word(s) with this root{result.total > result.rows.length ? ` (showing first ${result.rows.length})` : ''}</P>
                {result.rows.map((r) => (
                  <Pressable key={`${r.surah}:${r.ayah}:${r.word}`} onPress={() => onOpen(r.surah)} style={{ paddingVertical: 4 }}>
                    <Text style={{ fontSize: 16, color: '#1b5e4b' }}>{surahLabel(byNumber.get(r.surah), r.surah)}  -  ayah {r.ayah}, word {r.word}</Text>
                  </Pressable>
                ))}
              </View>
            )
          ) : null}
          <Btn secondary label="Sources and licences" onPress={() => router.push('/attribution')} />
          <Btn secondary label="Arabic typography test" onPress={() => router.push('/typography')} />
        </View>
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => onOpen(item.surah)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderRadius: 10, backgroundColor: '#e6efec' }}>
          <View>
            <Text style={{ color: '#1b5e4b', fontWeight: '600' }}>Surah {item.surah}</Text>
            <Text style={{ color: '#666' }}>{item.ayat} ayat{item.place ? `  -  ${item.place}` : ''}</Text>
          </View>
          {item.name ? <Text style={{ fontSize: 24, writingDirection: 'rtl' }}>{item.name}</Text> : null}
        </Pressable>
      )}
    />
  );
}

function SurahView({ content, surah, surahs, translations, onBack }: { content: Content; surah: number; surahs: Surah[]; translations: Translation[]; onBack: () => void }) {
  const learner = useLearnerDb();
  const info = surahs.find((s) => s.surah === surah);
  const [ayat, setAyat] = useState<{ ayah: number; text: string }[]>([]);
  const [translationId, setTranslationId] = useState<string | null>(null);
  const [trans, setTrans] = useState<Record<number, { text: string; footnotes: string }>>({});
  const [alignment, setAlignment] = useState<Record<number, boolean>>({});
  const [prefixes, setPrefixes] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [showNotes, setShowNotes] = useState(false);
  const [showRoots, setShowRoots] = useState(false);

  useEffect(() => { getAyat(content, surah).then(setAyat); getAyahAlignment(content, surah).then(setAlignment); getAyahPrefixWords(content, surah).then(setPrefixes); }, [surah]);
  useEffect(() => { listBookmarks(learner).then((rows) => setMarked(new Set(rows.filter((r) => r.surah === surah).map((r) => r.ayah)))); }, [surah]);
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

  return (
    <FlatList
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
          <Btn secondary={!showNotes} label={showNotes ? 'Footnotes: on' : 'Footnotes: off'} onPress={() => setShowNotes(!showNotes)} />
          <Btn secondary={!showRoots} label={showRoots ? 'Roots: on' : 'Roots: off'} onPress={() => setShowRoots(!showRoots)} />
        </View>
      }
      renderItem={({ item }) => (
        <View style={{ gap: 6, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: '#666' }}>{surah}:{item.ayah}</Text>
            <Pressable onPress={() => toggle(item.ayah)} accessibilityLabel="Bookmark"><Text style={{ fontSize: 24 }}>{marked.has(item.ayah) ? '\u2605' : '\u2606'}</Text></Pressable>
          </View>
          {showRoots ? <AyahWords content={content} surah={surah} ayah={item.ayah} text={item.text} aligned={alignment[item.ayah] === true} prefix={prefixes[item.ayah] ?? 0} /> : <ArabicText size={30}>{item.text}</ArabicText>}
          {translationId && trans[item.ayah] ? <P>{trans[item.ayah].text}</P> : null}
          {showNotes && trans[item.ayah]?.footnotes ? <P muted>{trans[item.ayah].footnotes}</P> : null}
          <AyahNotes surah={surah} ayah={item.ayah} />
        </View>
      )}
    />
  );
}

function AyahWords({ content, surah, ayah, text, aligned, prefix }: { content: Content; surah: number; ayah: number; text: string; aligned: boolean; prefix: number }) {
  const [roots, setRoots] = useState<{ word: number; root: string | null; rootRaw: string }[] | null>(null);
  useEffect(() => { getRootsForAyah(content, surah, ayah).then(setRoots); }, [surah, ayah]);
  if (roots === null) return <ArabicText size={30}>{text}</ArabicText>;
  const words = wordsWithRoots(text, roots, aligned, prefix);
  if (words) {
    return (
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 12 }}>
        {words.map((w, k) => (
          <View key={k} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 30, lineHeight: 52, writingDirection: 'rtl', color: '#111' }} selectable>{w.text}</Text>
            <Text style={{ fontSize: 18, color: w.root ? '#1b5e4b' : '#bbb' }}>{w.index === 0 ? ' ' : w.root ?? '-'}</Text>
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
        {roots.length === 0 ? <P muted>none listed</P> : roots.map((r) => <Text key={r.word} style={{ fontSize: 18 }}>{r.word}: {r.root ?? 'not converted'}</Text>)}
      </View>
    </View>
  );
}

function AyahNotes({ surah, ayah }: { surah: number; ayah: number }) {
  const learner = useLearnerDb();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<{ id: number; body: string }[]>([]);
  const [draft, setDraft] = useState('');
  const load = () => listNotesForAyah(learner, surah, ayah).then(setNotes);
  useEffect(() => { load(); }, [surah, ayah]);
  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={() => setOpen(!open)}><Text style={{ color: '#1b5e4b' }}>{open ? 'Hide notes' : `Notes (${notes.length})`}</Text></Pressable>
      {open ? (
        <View style={{ gap: 6 }}>
          {notes.map((n) => (
            <View key={n.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 15 }}>{n.body}</Text>
              <Pressable onPress={async () => { await deleteNote(learner, n.id); load(); }}><Text style={{ color: '#a33' }}>Delete</Text></Pressable>
            </View>
          ))}
          <TextInput value={draft} onChangeText={setDraft} placeholder="Write a note" multiline style={{ borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 8, fontSize: 16 }} />
          <Btn secondary label="Add note" onPress={async () => { try { await addNote(learner, surah, ayah, draft, Date.now()); setDraft(''); load(); } catch { /* blank note ignored */ } }} />
        </View>
      ) : null}
    </View>
  );
}

function SavedView({ content, surahs, onBack, onOpen }: { content: Content; surahs: Surah[]; onBack: () => void; onOpen: (n: number) => void }) {
  const learner = useLearnerDb();
  const byNumber = useMemo(() => new Map(surahs.map((s) => [s.surah, s])), [surahs]);
  const [bookmarks, setBookmarks] = useState<{ surah: number; ayah: number; text: string }[]>([]);
  const [notes, setNotes] = useState<{ id: number; surah: number; ayah: number; body: string }[]>([]);
  useEffect(() => {
    (async () => {
      const b = await listBookmarks(learner);
      const withText = [];
      for (const x of b) withText.push({ surah: x.surah, ayah: x.ayah, text: (await getAyahText(content, x.surah, x.ayah))?.text ?? '' });
      setBookmarks(withText);
      setNotes(await listAllNotes(learner));
    })();
  }, []);
  return (
    <FlatList
      data={[...bookmarks.map((b) => ({ key: `b${b.surah}:${b.ayah}`, kind: 'b' as const, ...b })), ...notes.map((n) => ({ key: `n${n.id}`, kind: 'n' as const, ...n }))]}
      keyExtractor={(i) => i.key}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      ListHeaderComponent={<View style={{ gap: 8 }}><Btn secondary label="< All surahs" onPress={onBack} /><H>Bookmarks and notes</H>{bookmarks.length + notes.length === 0 ? <Empty>Nothing saved yet. Tap the star on an ayah or add a note.</Empty> : null}</View>}
      renderItem={({ item }) => (
        <Pressable onPress={() => onOpen(item.surah)} style={{ gap: 4, padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 10 }}>
          <Text style={{ color: '#666' }}>{item.kind === 'b' ? '\u2605 ' : 'Note  '}{surahLabel(byNumber.get(item.surah), item.surah)}:{item.ayah}</Text>
          {item.kind === 'b' ? <ArabicText size={24}>{item.text}</ArabicText> : <P>{item.body}</P>}
        </Pressable>
      )}
    />
  );
}
