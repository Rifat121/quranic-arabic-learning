import { ArabicText, Banner, Card, H, P, Page, T } from '../components/ui';

// Typography test strings: single letter + mark combinations and repeated letters to
// show joining. They are NOT words, NOT educational content, NOT Quranic text.
export default function Typography() {
  return (
    <Page>
      <Banner>Typography test only - not educational content</Banner>
      <P muted>Check that marks sit above and below letters, repeated letters join, and the text is right-aligned and readable. Change the Arabic text size in Settings.</P>
      <Card>
        <T bold>Marks on one letter</T>
        <ArabicText>{'بَ  بِ  بُ  بْ  بّ  بً  بٍ  بٌ'}</ArabicText>
      </Card>
      <Card>
        <T bold>Joining (repeated letters)</T>
        <ArabicText>{'بببب  سسسس  ععع'}</ArabicText>
      </Card>
      <Card>
        <T bold>Sizes</T>
        <ArabicText size={22}>{'بَببِ'}</ArabicText>
        <ArabicText size={44}>{'بَببِ'}</ArabicText>
      </Card>
    </Page>
  );
}
