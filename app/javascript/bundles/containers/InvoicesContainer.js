import { connect } from 'react-redux';
import Grid from '../components/invoices/Grid';
import * as actions from '../actions/invoices';

const mapStateToProps = ({ invoices }) => (invoices);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
