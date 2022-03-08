import { connect } from 'react-redux';
import OrdersFulfillment from '../../components/purchaseOrders/OrdersFulfillment.jsx';
import * as actions from '../../actions/purchaseOrders/ordersFulfillment';

const mapStateToProps = ({ ordersFulfillment, currentUser }) => ({ ordersFulfillment, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(OrdersFulfillment);
