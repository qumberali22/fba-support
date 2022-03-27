import { connect } from 'react-redux';
import Grid from '../../components/twoStepInvoices/master/Grid.jsx';
import * as actions from '../../actions/twoStepInvoices/twoStepInvoices';

const mapStateToProps = ({ twoStepInvoices }) => (twoStepInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
