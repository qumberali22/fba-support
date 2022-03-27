import { connect } from 'react-redux';
import Grid from '../../components/catalogs/processedMainCatalogs/Grid.jsx';
import * as actions from '../../actions/catalog/processedMainCatalogs';
import { withRouter } from 'react-router';

const mapStateToProps = ({ processedCatalogs }) => (processedCatalogs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
