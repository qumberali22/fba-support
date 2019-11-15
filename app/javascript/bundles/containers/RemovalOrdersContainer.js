import { connect } from 'react-redux';
import Grid from '../components/removalOrders/Grid';
import * as actions from '../actions/removalOrders';

const mapStateToProps = ({ removal_orders }) => (removal_orders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
