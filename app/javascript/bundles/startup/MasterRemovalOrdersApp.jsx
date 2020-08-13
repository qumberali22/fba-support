import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/masterRemovalOrdersStore';
import MasterRemovalOrdersContainer from '../containers/MasterRemovalOrdersContainer';
import '../../utils/interseptors';


// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const MasterRemovalOrdersApp = (props) => (
  <Provider store={configureStore(props)}>
    <MasterRemovalOrdersContainer />
  </Provider>
);

export default MasterRemovalOrdersApp;
