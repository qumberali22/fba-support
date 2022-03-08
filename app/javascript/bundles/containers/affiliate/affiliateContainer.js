import { connect } from 'react-redux';
import Grid from '../../components/affiliate/UsersGrid.jsx';
import * as actions from '../../actions/affiliate';

const mapStateToProps = ({
  affiliate,
  currentUser
}) => ({
  affiliate,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
