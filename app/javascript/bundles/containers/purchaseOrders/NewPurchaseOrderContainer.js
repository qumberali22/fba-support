import { connect } from 'react-redux';
import Grid from '../../components/purchaseOrders/newPurchaseOrder.jsx';
import * as actions from '../../actions/purchaseOrders/newPurchaseOrder';

const mapStateToProps = ({
  newPurchaseOrders
}) => (newPurchaseOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
