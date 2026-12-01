import { SOURCES } from '../content/sources';
import { Card, H, P, Page, T } from '../components/ui';
import { useAppTheme } from '../theme/ThemeContext';

export default function Attribution() {
  const { theme } = useAppTheme();
  return (
    <Page>
      <H>Sources and licences</H>
      <P muted>Content is shown as supplied by each source. This is a personal-use app.</P>
      {SOURCES.map((s) => (
        <Card key={s.id}>
          <T bold size={17}>{s.name}</T>
          <T size={14} color={theme.colors.primary}>Credit: {s.attribution}</T>
          <T size={14}>Licence: {s.licence}</T>
          {s.url !== 'unknown' ? <T size={13} muted selectable>{s.url}</T> : <T size={13} muted>Original source not recorded</T>}
          {s.terms.map((t) => <T key={t} size={14} muted>- {t}</T>)}
        </Card>
      ))}
    </Page>
  );
}
