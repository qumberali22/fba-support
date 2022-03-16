import { connect } from 'react-redux';
import Grid from '../components/referalUsers/Grid.jsx';
import * as actions from '../actions/referalUsers';

const mapStateToProps = ({ referals, current_user }) => ({
  ...referals,
  currentUser: current_user
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
