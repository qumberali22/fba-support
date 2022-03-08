import { connect } from 'react-redux';
import Grid from '../components/masterRemovalOrders/Grid.jsx';
import * as actions from '../actions/masterRemovalOrders';

const mapStateToProps = ({ masterRemovalOrders }) => (masterRemovalOrders);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
