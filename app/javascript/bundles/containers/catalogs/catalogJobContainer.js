import { connect } from 'react-redux';
import Grid from '../../components/catalogs/catalogJobs/Grid.jsx';
import * as actions from '../../actions/catalog/catalogJob';
import { withRouter } from 'react-router';

const mapStateToProps = ({ catalogJobs }) => (catalogJobs);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
