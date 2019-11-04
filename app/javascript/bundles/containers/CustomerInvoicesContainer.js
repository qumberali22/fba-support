import { connect } from 'react-redux';
import Grid from '../components/customerInvoices/Grid';
import * as actions from '../actions/customerInvoices';

const mapStateToProps = ({ customerInvoices }) => (customerInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
