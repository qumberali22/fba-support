import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/vendorsStore';
import VendorsContainer from '../containers/VendorsContainer';

const VendorsApp = (props) => (
  <Provider store={configureStore(props)}>
    <VendorsContainer />
  </Provider>
);

export default VendorsApp;
