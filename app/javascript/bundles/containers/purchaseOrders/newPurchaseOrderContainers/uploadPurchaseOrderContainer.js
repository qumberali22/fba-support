import { connect } from 'react-redux';
import Grid from '../../../components/purchaseOrders/newPurchaseOrders/uploadPurchaseOrder.jsx';
import * as actions from '../../../actions/purchaseOrders/newPurchaseOrders/uploadPurchaseOrders';

const mapStateToProps = ({
  uploadPurchaseOrder
}) => (uploadPurchaseOrder);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
