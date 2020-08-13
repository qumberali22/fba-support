import React from 'react';
import { Provider } from 'react-redux';
import axios from 'axios';

import configureStore from '../store/userInvoicesStore';
import UserInvoicesContainer from '../containers/userInvoicesContainer';
import '../../utils/interseptors';


// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const UserInvoicesApp = (props) => (
  <Provider store={configureStore(props)}>
    <UserInvoicesContainer />
  </Provider>
);

export default UserInvoicesApp;
