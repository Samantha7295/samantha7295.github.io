import { createHome } from './components/home';
import { createPixelField } from './effects/pixel-field';
import { createInteractivePond } from './effects/interactive-pond';
import { createFloatingPlants } from './effects/floating-plants';
import { createNotebook } from './components/notebook';
import { createDustAudio } from './effects/dust-audio';
import { createPondAudio } from './effects/pond-audio';
import './styles/base.css';
import './styles/home.css';
import './styles/pond.css';
import './styles/notebook.css';
import './styles/dock.css';
import './styles/pixel-theme.css';
import './styles/notebook-details.css';
import './styles/contact-scrapbook.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing application root');

const home = createHome();
const navigation = createNotebook();
const plants = createFloatingPlants();
const pond = createInteractivePond(plants.waterBodies);
const field = createPixelField(home, navigation.dialog);
const destroyDustAudio = createDustAudio();
const destroyPondAudio = createPondAudio(navigation.dialog);
app.append(pond.canvas, plants.canvas, plants.spritesCanvas, field.canvas, home, navigation.navigation, navigation.dialog);

if (import.meta.hot) import.meta.hot.dispose(() => {
  destroyDustAudio();
  destroyPondAudio();
  field.destroy(); pond.destroy(); plants.destroy(); navigation.destroy();
});
