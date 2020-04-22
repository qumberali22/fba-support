import { connect } from "react-redux";
import Grid from '../../components/purchaseOrders/allOrdersGrid.jsx';
import * as actions from '../../actions/purchaseOrders/allOrders';

const mapStateToProps = ({
  allOrders
}) => (allOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(
  Grid
);
