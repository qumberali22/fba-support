import { connect } from 'react-redux';
import Grid from '../components/workers/Grid.jsx';
import * as actions from '../actions/workers';

const mapStateToProps = ({ workers }) => (workers);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
