import { connect } from 'react-redux';
import Grid from '../components/beltRemoval/Grid.jsx';
import * as actions from '../actions/beltRemovals';

const mapStateToProps = ({ beltRemovals }) => (beltRemovals);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
