import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import Grid from '../../components/internalStorageInvoices/MasterInvoicesGrid.jsx';
import * as actions from '../../actions/internalStorageInvoices/masterInvoices';

const mapStateToProps = ({ masterStorageInvoices }) => masterStorageInvoices;

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
