import App from './App';
import { ApplicationRuntime } from '../../src/application-runtime';
import { mountApplication } from '../../src/bootstrap';

mountApplication(<ApplicationRuntime application="make-it-weird"><App /></ApplicationRuntime>);
