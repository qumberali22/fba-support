import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/inboundFlowStore';
import InboundFlow from '../containers/inboundFlow/inboundFlowContainer';
import '../../utils/interseptors';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

const CustomerinvoicesApp = (props) => (
  <Provider store={configureStore(props)}>
    <InboundFlow />
  </Provider>
);

export default CustomerinvoicesApp;
