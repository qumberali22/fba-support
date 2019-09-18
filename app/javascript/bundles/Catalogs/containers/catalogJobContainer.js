import { connect } from 'react-redux';
import Grid from '../components/catalogJobs/Grid';
import * as actions from '../actions/catalogJob';
import { withRouter } from 'react-router';

const mapStateToProps = ({ catalogJobs }) => (catalogJobs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
