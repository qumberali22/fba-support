import { connect } from 'react-redux';
import Grid from '../../../components/purchaseOrders/newPurchaseOrders/simplePurchaseOrderGrid.jsx';
import * as actions from '../../../actions/purchaseOrders/newPurchaseOrders/simplePurchaseOrders';

const mapStateToProps = ({
  simplePurchaseOrders
}) => (simplePurchaseOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
