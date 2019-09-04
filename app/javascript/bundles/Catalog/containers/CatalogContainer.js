import { connect } from 'react-redux';
import Grid from '../components/Grid';
import * as actions from '../actions/catalog';

const mapStateToProps = ({ catalog }) => (catalog);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
