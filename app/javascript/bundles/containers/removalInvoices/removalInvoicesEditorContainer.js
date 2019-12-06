import { connect } from 'react-redux';
import { withRouter } from 'react-router';
// eslint-disable-next-line import/no-unresolved
import Editor from '../../components/removalInvoices/Editor';
import * as actions from '../../actions/removalInvoices/removalInvoicesEditor';

const mapStateToProps = ({
  removalInvoiceEditor
}) => (removalInvoiceEditor);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Editor));
