import { connect } from 'react-redux';
import Grid from '../../components/admin/UsersGrid.jsx';
import * as actions from '../../actions/admin/users';

const mapStateToProps = ({
  adminUsers,
  currentUser
}) => ({
  adminUsers,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
