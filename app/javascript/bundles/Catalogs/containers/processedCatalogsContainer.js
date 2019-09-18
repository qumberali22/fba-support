import { connect } from 'react-redux';
import Grid from '../components/processedCatalogs/Grid';
import * as actions from '../actions/processedCatalogs';
import { withRouter } from 'react-router';

const mapStateToProps = ({ processedCatalogs }) => (processedCatalogs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
