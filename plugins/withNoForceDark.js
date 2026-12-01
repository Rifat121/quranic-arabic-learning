// Stops Android's automatic "force dark" from re-colouring the app (the app has its own light and dark themes).
const { withAndroidStyles } = require('@expo/config-plugins');

module.exports = function withNoForceDark(config) {
  return withAndroidStyles(config, (c) => {
    const styles = c.modResults.resources.style || [];
    const app = styles.find((s) => s.$.name === 'AppTheme');
    if (app) {
      app.item = (app.item || []).filter((i) => i.$.name !== 'android:forceDarkAllowed');
      app.item.push({ $: { name: 'android:forceDarkAllowed' }, _: 'false' });
    }
    return c;
  });
};
