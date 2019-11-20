import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/removalOrdersStore';
import RemovalOrderContainer from '../containers/RemovalOrdersContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const RemovalOrdersApp = (props) => (
  <Provider store={configureStore(props)}>
    <RemovalOrderContainer />
  </Provider>
);

export default RemovalOrdersApp;
