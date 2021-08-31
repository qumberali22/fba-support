import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom'

import configureStore from '../store/purchaseOrdersStore';
import PendingPoIndicesContainer from '../containers/purchaseOrders/PendingPoIndicesContainer';
import PendingPosContainer from '../containers/purchaseOrders/PendingPosContainer';
import NewPurchaseOrderContainer from '../containers/purchaseOrders/NewPurchaseOrderContainer';
import PurchaseOrderDetailsContainer from '../containers/purchaseOrders/newPurchaseOrderContainers/purchaseOrderDetailsContainer';
import combinedOrdersContainer from '../containers/purchaseOrders/combinedOrders/combinedOrdersContainer';
import Journal from '../containers/purchaseOrders/JournalContainer';
import PendingItemsContainer from '../containers/purchaseOrders/PendingItemsContainer';
import OrdersProgressUpdate from '../containers/purchaseOrders/OrdersProgressUpdates';

import PoInvoicesContainer from '../containers/PoInvoicesContainer';
import PurchaseInvoicesContainer from '../containers/PurchasingInvoicesContainer';
import '../../utils/interseptors';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const PurchaseOrdersApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <ContainerRoute exact path="/react/pending_po_indices" component={PendingPoIndicesContainer} />
        <ContainerRoute exact path="/react/orders_progress_update" component={OrdersProgressUpdate} />
        <ContainerRoute path="/react/pending_po_indices/:id" component={PendingPosContainer} />
        <ContainerRoute exact path="/react/po/list" component={NewPurchaseOrderContainer} />
        <ContainerRoute exact path="/react/pos/:id" component={PurchaseOrderDetailsContainer} />
        <ContainerRoute exact path="/react/bulk_shipment/:id" component={PurchaseOrderDetailsContainer} />
        <ContainerRoute exact path="/react/combined-orders" component={combinedOrdersContainer} />
        <ContainerRoute exact path="/react/purchase_orders/po_invoices" component={PoInvoicesContainer} />
        <ContainerRoute exact path="/react/purchase_orders/invoices" component={PurchaseInvoicesContainer} />
        <ContainerRoute exact path="/react/journal" component={Journal} />
        <ContainerRoute exact path="/react/po/list/:id" component={PendingItemsContainer} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
  )} />
);

export default PurchaseOrdersApp;
