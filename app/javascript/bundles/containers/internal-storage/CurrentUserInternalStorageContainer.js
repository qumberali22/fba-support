import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import Grid from '../../components/internal-storage/currentUserGrid.jsx';
import * as actions from '../../actions/internal-storage/current-user-internal-storage';

const mapStateToProps = ({
  currentUserInternalStorage,
  currentUser
}) => ({
  currentUserInternalStorage,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
