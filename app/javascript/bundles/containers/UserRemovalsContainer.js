import { connect } from 'react-redux';
import Grid from '../components/userRemovals/Grid.jsx';
import * as actions from '../actions/userRemovals';

const mapStateToProps = ({ userRemovals }) => (userRemovals);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
