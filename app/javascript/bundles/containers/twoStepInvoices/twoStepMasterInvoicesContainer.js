import { connect } from 'react-redux';
import Grid from '../../components/twoStepInvoices/master/Grid';
import * as actions from '../../actions/twoStepInvoices/twoStepMasterInvoices';

const mapStateToProps = ({ twoStepMasterInvoices }) => (twoStepMasterInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
