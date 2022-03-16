import { connect } from 'react-redux';
import Grid from '../components/products/Grid.jsx';

import * as repricerProdAction from '../actions/reprice';
import * as ProdActions from '../actions/products';
import {getOrdersDetails} from '../actions/purchaseOrders/pendingPoIndices'

const mapStateToProps = ({ products, currentUser, Products, pendingPoIndices }) => {
  return {
    ...products,
    currentUser: currentUser?.current_User,
    isRepricerDataSynced: currentUser?.isRepricerDataSynced,
    Products,
    pendingPoIndices
  }
};

export default connect(mapStateToProps, { ...repricerProdAction, ...ProdActions, getOrdersDetails }, null, { forwardRef: true })(Grid);
