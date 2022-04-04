import { connect } from 'react-redux';
import Grid from '../../components/lister/Upload.jsx';
import * as actions from '../../actions/lister/upload';

const mapStateToProps = ({ upload, currentUser }) => ({ ...upload, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
