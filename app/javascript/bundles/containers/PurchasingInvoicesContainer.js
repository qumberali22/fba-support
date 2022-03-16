import { connect } from 'react-redux';
import Grid from '../components/purchasingInvoices/Grid.jsx';
import * as actions from '../actions/purchasingInvoices';

const mapStateToProps = ({ purchasingInvoices }) => ({ ...purchasingInvoices });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
