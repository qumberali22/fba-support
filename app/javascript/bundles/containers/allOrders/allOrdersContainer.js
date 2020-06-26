import { connect } from "react-redux";
import Grid from '../../components/purchaseOrders/allOrdersGrid.jsx';
import * as actions from '../../actions/purchaseOrders/allOrders';

const mapStateToProps = ({
  user,
  allOrders
}) => ({ ...allOrders, currentUser: user });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(
  Grid
);
