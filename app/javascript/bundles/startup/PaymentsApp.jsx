import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/paymentsStore';
import PaymentContainer from '../containers/PaymentContainer';

const PaymentsApp = (props) => (
  <Provider store={configureStore(props)}>
    <PaymentContainer />
  </Provider>
);

export default PaymentsApp;
