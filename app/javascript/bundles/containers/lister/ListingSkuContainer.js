import { connect } from 'react-redux';
import Grid from '../../components/lister/ListingSKU.jsx';
import * as actions from '../../actions/lister/listingSku';

const mapStateToProps = ({ listingSku, currentUser }) => ({ ...listingSku, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);