import { connect } from 'react-redux';
import Grid from '../../components/lister/ApproveMatches.jsx';
import * as actions from '../../actions/lister/approveMatches';

const mapStateToProps = ({ approveMatches, currentUser }) => ({ ...approveMatches, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);