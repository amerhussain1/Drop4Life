import 'react-native-url-polyfill/auto';

/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);

// Native projects were originally generated with this component name. Keep it
// registered so already-installed builds load the bundle before they are rebuilt.
if (appName !== 'DropForLife') {
  AppRegistry.registerComponent('DropForLife', () => App);
}
