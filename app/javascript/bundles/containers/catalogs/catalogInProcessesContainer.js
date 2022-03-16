import { connect } from 'react-redux';
import Grid from '../../components/catalogs/catalogInProcessing/Grid.jsx';
import * as actions from '../../actions/catalog/CatalogInProcesses';
import { withRouter } from 'react-router';

const mapStateToProps = ({ processingCatalogs }) => (processingCatalogs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
