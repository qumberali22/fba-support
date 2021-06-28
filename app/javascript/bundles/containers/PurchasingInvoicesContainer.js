import { connect } from 'react-redux';
import Grid from '../components/purchasingInvoices/Grid';
import * as actions from '../actions/purchasingInvoices';

const mapStateToProps = ({ purchasingInvoices, current_user_role, current_user_id }) => ({ ...purchasingInvoices, current_user_role, current_user_id });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
