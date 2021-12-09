import { connect } from 'react-redux';
import ChargeClient from '../../components/chargeClient/Grid';
import * as actions from '../../actions/purchaseOrders/combinedOrders/combinedOrders';

const mapStateToProps = ({
  combinedOrders,
  currentUser
}) => ({ combinedOrders, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(ChargeClient);
