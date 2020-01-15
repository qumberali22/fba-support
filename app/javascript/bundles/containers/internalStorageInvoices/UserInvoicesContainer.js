import { connect } from 'react-redux';
import Grid from '../../components/internalStorageInvoices/UserInvoicesGrid.jsx';
import * as actions from '../../actions/internalStorageInvoices/userInvoices';

const mapStateToProps = ({ userStorageInvoices }) => userStorageInvoices;

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
