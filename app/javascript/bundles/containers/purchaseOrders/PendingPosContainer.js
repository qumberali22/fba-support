import { connect } from 'react-redux';
import Grid from '../../components/purchaseOrders/PendingPosGrid.jsx';
import * as actions from '../../actions/purchaseOrders/pendingPos';

const mapStateToProps = ({
  pendingPos
}) => (pendingPos);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
