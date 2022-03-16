import Grid from '../../components/purchaseOrders/newPurchaseOrders/pendingPurchaseOrder/pendingPOitems/PendingItemsDrawer.jsx';
import * as actions from '../../actions/purchaseOrders/newPurchaseOrders/pendingPurchaseOrders';
import { connect } from 'react-redux';

const mapStateToProps = ({
  pendingPurchaseOrders
}) => (pendingPurchaseOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
