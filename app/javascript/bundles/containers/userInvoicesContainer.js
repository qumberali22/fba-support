import { connect } from 'react-redux';
import Grid from '../components/userInvoices/Grid';
import * as actions from '../actions/userInvoices';

const mapStateToProps = ({ userInvoices, current_user }) => ({userInvoices,current_user});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
