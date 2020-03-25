import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'

import configureStore from '../store/companyStore';
import CompanyContainer from '../containers/company/companyContainer';
// import dashboardContainer from '../containers/affiliate/dashboardContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const CompanyApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
        <Switch>
          <ContainerRoute path="/react/companies" component={CompanyContainer} />
        </Switch>
     </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
  )} />
);

export default CompanyApp;
