import { connect } from 'react-redux';
import Grid from '../../components/purchaseOrders/PendingPosGrid.jsx';
import * as actions from '../../actions/purchaseOrders/pendingPoIndices';

const mapStateToProps = ({
  pendingPoIndices
}) => (pendingPoIndices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
