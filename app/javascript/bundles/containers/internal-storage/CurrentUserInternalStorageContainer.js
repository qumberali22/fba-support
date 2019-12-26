import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import Grid from '../../components/internal-storage/currentUserGrid.jsx';
import * as actions from '../../actions/internal-storage/current-user-internal-storage';

const mapStateToProps = ({ currentUserInternalStorage }) => currentUserInternalStorage;

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
