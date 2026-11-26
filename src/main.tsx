import { render } from 'preact';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/unbounded/latin-700.css';
import '@fontsource/unbounded/latin-800.css';
import './ui/theme.css';
import { initHorloge } from './engine/clock';
import { demanderPersistance } from './store/storage';
import { initStore } from './store/state';
import { App } from './app';

initHorloge(location.search);
initStore();
void demanderPersistance();

render(<App />, document.getElementById('app')!);
