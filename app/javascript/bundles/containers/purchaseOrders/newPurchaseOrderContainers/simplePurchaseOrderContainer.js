import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import Grid from '../../../components/purchaseOrders/newPurchaseOrders/simplePurchaseOrder/simplePurchaseOrderGrid.jsx';
import * as actions from '../../../actions/purchaseOrders/newPurchaseOrders/simplePurchaseOrder/simplePurchaseOrders';

const mapStateToProps = ({
  simplePurchaseOrders
}) => (simplePurchaseOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
