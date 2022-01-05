import { connect } from 'react-redux';
import Grid from '../components/twoStepInvoices/Grid';
import * as actions from '../actions/twoStepInvoices';

const mapStateToProps = ({ twoStepInvoices }) => (twoStepInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
