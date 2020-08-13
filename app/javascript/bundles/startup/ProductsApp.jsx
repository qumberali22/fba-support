import React from 'react';
import { Provider } from 'react-redux';
import axios from 'axios';

import configureStore from '../store/productsStore';
import ProductsContainer from '../containers/ProductsContainer';
import { pendingRequestInterceptors, pendingRsponseInterceptors } from '../../utils/interceptors';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

axios.interceptors.request.use(...pendingRequestInterceptors);
axios.interceptors.response.use(...pendingRsponseInterceptors);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const ProductsApp = (props) => (
  <Provider store={configureStore(props)}>
    <ProductsContainer />
  </Provider>
);

export default ProductsApp;
