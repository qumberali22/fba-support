import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/fbaremovalshipmentsStore';
import FbaremovalshipmentContainer from '../containers/FbaremovalshipmentContainer';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const FbaremovalshipmentsApp = (props) => (
  <Provider store={configureStore(props)}>
    <FbaremovalshipmentContainer />
  </Provider>
);

export default FbaremovalshipmentsApp;
