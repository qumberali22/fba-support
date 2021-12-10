import { connect } from 'react-redux';
import ChargeClient from '../../components/chargeClient/Grid';
import * as combinedOrderActions from '../../actions/purchaseOrders/combinedOrders/combinedOrders';
import * as paymentActions from '../../actions/payment';

const mapStateToProps = ({
  combinedOrders,
  currentUser,
  paymentsReducer
}) => ({ combinedOrders, currentUser, paymentsReducer });

export default connect(mapStateToProps, { ...combinedOrderActions, ...paymentActions }, null, { forwardRef: true })(ChargeClient);
