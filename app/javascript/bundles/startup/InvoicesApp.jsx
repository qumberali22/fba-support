import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/invoicesStore';
import InvoicesContainer from '../containers/InvoicesContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const InvoicesApp = (props) => (
  <Provider store={configureStore(props)}>
    <InvoicesContainer {...props} />
  </Provider>
);

export default InvoicesApp;
