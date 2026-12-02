import App from './App';
import { ApplicationRuntime } from '../../src/application-runtime';
import { mountApplication } from '../../src/bootstrap';

mountApplication(<ApplicationRuntime application="what-if"><App /></ApplicationRuntime>);
