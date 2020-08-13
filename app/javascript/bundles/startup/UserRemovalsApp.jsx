import React from 'react';
import { Provider } from 'react-redux';
import axios from 'axios';

import configureStore from '../store/userRemovalsStore';
import UserRemovalsContainer from '../containers/UserRemovalsContainer';
import { pendingRsponseInterceptors, pendingRequestInterceptors } from '../../utils/interceptors';

axios.interceptors.request.use(...pendingRequestInterceptors);
axios.interceptors.response.use(...pendingRsponseInterceptors);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const UserRemovalsApp = (props) => (
  <Provider store={configureStore(props)}>
    <UserRemovalsContainer />
  </Provider>
);

export default UserRemovalsApp;
