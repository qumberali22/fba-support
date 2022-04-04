import { connect } from 'react-redux';
import Grid from '../components/subscriptionInvoices/Grid.jsx';
import * as actions from '../actions/subscriptionInvoices';

const mapStateToProps = ({
  subscriptionInvoices,
  current_user: currentUser
}) => ({
  subscriptionInvoices,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
