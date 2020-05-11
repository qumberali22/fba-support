import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/workersStore';
import WorkersContainer from '../containers/WorkersContainer';

const WorkersApp = (props) => (
  <Provider store={configureStore(props)}>
    <WorkersContainer />
  </Provider>
);

export default WorkersApp;