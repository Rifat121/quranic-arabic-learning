import { ContentGate } from '../../features/content/ContentGate';
import { Explorer } from '../../features/quran/Explorer';

export default function Quran() {
  return (
    <ContentGate title="Quran Explorer">
      <Explorer />
    </ContentGate>
  );
}
