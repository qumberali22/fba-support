import { connect } from 'react-redux';
import Grid from '../components/Grid';
import * as actions from '../actions/catalogJob';

const mapStateToProps = ({ catalogJobs }) => (catalogJobs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
