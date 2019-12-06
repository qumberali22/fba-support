import { connect } from 'react-redux';
// eslint-disable-next-line import/no-unresolved
import Grid from '../../components/removalInvoices/Grid';
import * as actions from '../../actions/removalInvoices/removalInvoicesGrid';

const mapStateToProps = ({
  removalInvoices
}) => (removalInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
