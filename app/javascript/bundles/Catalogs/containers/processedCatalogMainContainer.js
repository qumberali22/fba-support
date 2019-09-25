import { connect } from 'react-redux';
import Grid from '../components/processedMainCatalogs/Grid';
import * as actions from '../actions/processedMainCatalogs';
import { withRouter } from 'react-router';

const mapStateToProps = ({ processedCatalogs }) => (processedCatalogs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
