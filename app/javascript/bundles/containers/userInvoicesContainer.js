import { connect } from 'react-redux';
import Grid from '../components/userInvoices/Grid.jsx';
import * as actions from '../actions/userInvoices';

const mapStateToProps = ({ userInvoices }) => (userInvoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
