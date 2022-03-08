import { connect } from 'react-redux';
// eslint-disable-next-line import/no-unresolved
import Grid from '../../components/removalInvoices/master/Grid.jsx';
import * as actions from '../../actions/removalInvoices/masterRemovalInvoices';

const mapStateToProps = ({
  removalInvoices
}) => (removalInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
