import { connect } from 'react-redux';
import Grid from '../../../components/purchaseOrders/newPurchaseOrders/uploadPurchaseOrder.jsx';
import * as actions from '../../../actions/purchaseOrders/newPurchaseOrders/uploadPurchaseOrders';
import { getSimplePurchaseOrders, getVendors } from '../../../actions/purchaseOrders/newPurchaseOrders/simplePurchaseOrder/simplePurchaseOrders';

const mapStateToProps = ({
  uploadPurchaseOrder,
  currentUser
}) => ({ uploadPurchaseOrder, currentUser });

const mapActionsToProps = {
  ...actions,
  getSimplePurchaseOrders,
  getSimplePurchaseOrdersVendors: getVendors
}

export default connect(mapStateToProps, mapActionsToProps, null, { forwardRef: true })(Grid);
