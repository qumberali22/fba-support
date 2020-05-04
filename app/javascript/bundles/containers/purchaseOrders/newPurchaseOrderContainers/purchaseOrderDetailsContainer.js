import { connect } from 'react-redux';
import Grid from '../../../components/purchaseOrders/newPurchaseOrders/simplePurchaseOrder/purchaseOrderDetailsGrid.jsx';
import * as actions from '../../../actions/purchaseOrders/newPurchaseOrders/simplePurchaseOrder/purchaseOrderDetails';

const mapStateToProps = ({
  purchaseOrderDetails
}) => (purchaseOrderDetails);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
