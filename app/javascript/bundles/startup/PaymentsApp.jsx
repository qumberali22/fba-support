import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom';

import configureStore from '../store/paymentsStore';
import PaymentContainer from '../containers/PaymentContainer';
import CardInformationContainer from '../containers/CardInformationContainer';

const PaymentsApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <ContainerRoute exact path="/react/payments" component={PaymentContainer} />
        <ContainerRoute exact path="/react/payments/card_information" component={CardInformationContainer} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
   )} />
);

export default PaymentsApp;
