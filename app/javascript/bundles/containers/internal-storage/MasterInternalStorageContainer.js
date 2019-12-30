import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import Grid from '../../components/internal-storage/masterGrid.jsx';
import * as actions from '../../actions/internal-storage/master-internal-storage';

const mapStateToProps = ({ masterInternalStorage }) => masterInternalStorage;

export default connect(mapStateToProps, actions, null, { forwardRef: true })(withRouter(Grid));
