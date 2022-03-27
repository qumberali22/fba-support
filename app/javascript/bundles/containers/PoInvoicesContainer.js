import { connect } from 'react-redux';
import Grid from '../components/poInvoices/Grid.jsx';
import * as actions from '../actions/poInvoices';

const mapStateToProps = ({ poInvoices, current_user_role, current_user_id }) => ({ ...poInvoices, current_user_role, current_user_id });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
