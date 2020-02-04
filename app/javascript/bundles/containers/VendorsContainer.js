import { connect } from 'react-redux';
import Grid from '../components/vendors/Grid.jsx';
import * as actions from '../actions/vendors';

const mapStateToProps = ({ vendors }) => (vendors);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
