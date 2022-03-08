import { connect } from 'react-redux';
import Grid from '../components/sales/Grid.jsx';
import * as actions from '../actions/sales';

const mapStateToProps = ({ sales, currentUser }) => ({ ...sales, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
