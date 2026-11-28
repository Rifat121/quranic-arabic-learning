import { SOURCES } from '../content/sources';
import { H, P, Page } from '../components/ui';

export default function Attribution() {
  return (
    <Page>
      <H>Sources and licences</H>
      <P muted>Content is shown unmodified. Personal-use app.</P>
      {SOURCES.map((s) => (
        <Page key={s.id}>
          <H>{s.name}</H>
          <P>Credit: {s.attribution}</P>
          <P>Licence: {s.licence}</P>
          <P muted>{s.url}</P>
          {s.terms.map((t) => <P key={t} muted>- {t}</P>)}
        </Page>
      ))}
    </Page>
  );
}
