import { connect } from 'react-redux';
import Grid from '../../../components/purchaseOrders/newPurchaseOrders/pendingPurchaseOrder/pendingPurchaseOrderGrid.jsx';
import * as actions from '../../../actions/purchaseOrders/newPurchaseOrders/pendingPurchaseOrders';

const mapStateToProps = ({
  pendingPurchaseOrders
}) => (pendingPurchaseOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
