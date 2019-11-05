import { connect } from 'react-redux';
import Test from '../components/customerInvoices/Test';
import * as actions from '../actions/fbaremovalshipment';

const mapStateToProps = ({ customerInvoices }) => (customerInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Test);
