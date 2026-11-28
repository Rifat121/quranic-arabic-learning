import { ArabicText, Banner, H, P, Page } from '../components/ui';

// Typography test strings: single letter + mark combinations and repeated letters to
// show joining. They are NOT words, NOT educational content, NOT Quranic text.
export default function Typography() {
  return (
    <Page>
      <Banner>Typography test only - not educational content</Banner>
      <H>Harakat on one letter</H>
      <ArabicText>{'بَ  بِ  بُ  بْ  بّ  بً  بٍ  بٌ'}</ArabicText>
      <H>Joining (repeated letters)</H>
      <ArabicText>{'بببب  سسسس  ععع'}</ArabicText>
      <H>Sizes</H>
      <ArabicText size={22}>{'بَببِ'}</ArabicText>
      <ArabicText size={44}>{'بَببِ'}</ArabicText>
      <P muted>Check on phone: marks sit above/below letters, letters join, text is right-aligned and selectable.</P>
    </Page>
  );
}
