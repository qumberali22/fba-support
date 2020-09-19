import axios from 'axios';
import { pendingRsponseInterceptors, pendingRequestInterceptors } from './pendingRequest';

axios.interceptors.request.use(...pendingRequestInterceptors);
axios.interceptors.response.use(...pendingRsponseInterceptors);
