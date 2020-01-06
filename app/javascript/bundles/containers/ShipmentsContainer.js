import { connect } from 'react-redux';
import Grid from '../components/shipments/Grid.jsx';
import * as actions from '../actions/shipments';

const mapStateToProps = ({
  shipments,
  current_user: currentUser
}) => ({
  ...shipments,
  ...currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
