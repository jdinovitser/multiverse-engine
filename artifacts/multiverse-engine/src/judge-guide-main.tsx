import App from './App';
import { mountApplication } from '@workspace/creative-platform-react/bootstrap';

// Keep separate HTML bootstraps so Vite retains the collection's manifest entry.
// Both entrances deliberately mount the same router and judging component.
mountApplication(<App />);
