import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/repriceStore';
import RepriceContainer from '../containers/RepriceContainer';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

const RepriceApp = (props) => (
  <Provider store={configureStore(props)}>
    <RepriceContainer />
  </Provider>
);

export default RepriceApp;
