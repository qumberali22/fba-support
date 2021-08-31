import { connect } from 'react-redux';
// import Grid from '../../components/purchaseOrders/PendingPoIndicesGrid.jsx';
import Grid from '../../components/purchaseOrders/OrdersProgressUpdatesGrid';
import * as actions from '../../actions/purchaseOrders/pendingPoIndices';

const mapStateToProps = ({
  pendingPoIndices,
  currentUser
}) => ({ pendingPoIndices, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid)