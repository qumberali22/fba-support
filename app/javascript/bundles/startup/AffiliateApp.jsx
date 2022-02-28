import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'

import configureStore from '../store/affiliateStore';
import AffiliateContainer from '../containers/affiliate/affiliateContainer';
import dashboardContainer from '../containers/affiliate/dashboardContainer';
import AccountSettingsContainer from '../containers/affiliate/accountSettingsContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const AffiliateApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
        <Switch>
          <ContainerRoute exact path="/react/affiliate/dashboard" component={dashboardContainer} />
          <ContainerRoute exact path="/react/affiliate/account_settings" component={AccountSettingsContainer} />
          <ContainerRoute path="/react/affiliate" component={AffiliateContainer} />
        </Switch>
     </BrowserRouter> 
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
  )} />
);

export default AffiliateApp;
