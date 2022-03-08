import { connect } from 'react-redux';
import Grid from '../../components/catalogs/processedCatalogs/Grid.jsx';
import * as actions from '../../actions/catalog/processedCatalogs';
import { withRouter } from 'react-router';

const mapStateToProps = ({ vendorProcessedCatalogs }) => (vendorProcessedCatalogs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
