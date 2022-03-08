import { connect } from 'react-redux';
import Grid from '../components/customerInvoices/Grid.jsx';
import * as actions from '../actions/customerInvoices';

const mapStateToProps = ({ customerInvoices, current_user_role, current_user_id }) => ({ customerInvoices, current_user_role, current_user_id });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
