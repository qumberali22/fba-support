import { connect } from 'react-redux';
import Grid from '../components/products/Grid';
import * as ProdActions from '../actions/products';
import {getOrdersDetails} from '../actions/purchaseOrders/pendingPoIndices'

const mapStateToProps = ({ products, currentUser, pendingPoIndices }) => ({
  ...products,
  currentUser,
  pendingPoIndices
});

export default connect(mapStateToProps, {...ProdActions, getOrdersDetails}, null, { forwardRef: true })(Grid);
