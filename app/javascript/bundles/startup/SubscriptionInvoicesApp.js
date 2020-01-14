import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/subscriptionInvoicesStore';
import SubscriptionInvoicesContainer from '../containers/SubscriptionInvoicesContainer';

const SubscriptionInvoicesApp = (props) => (
  <Provider store={configureStore(props)}>
    <SubscriptionInvoicesContainer />
  </Provider>
);

export default SubscriptionInvoicesApp;
