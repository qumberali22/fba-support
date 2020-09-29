import { connect } from 'react-redux';
import Grid from '../../../components/purchaseOrders/combinedOrders/Grid.jsx';
import * as actions from '../../../actions/purchaseOrders/combinedOrders/combinedOrders';

const mapStateToProps = ({
  combinedOrders
}) => (combinedOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
