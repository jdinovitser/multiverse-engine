import App from './App';
import { ApplicationRuntime } from '@workspace/creative-platform-react/application-runtime';
import { mountApplication } from '@workspace/creative-platform-react/bootstrap';

mountApplication(<ApplicationRuntime application="make-it-weird"><App /></ApplicationRuntime>);
