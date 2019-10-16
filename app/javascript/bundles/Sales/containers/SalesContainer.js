import { connect } from 'react-redux';
import Grid from '../components/Grid';
import * as actions from '../actions/sales';

const mapStateToProps = ({ sales }) => (sales);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
