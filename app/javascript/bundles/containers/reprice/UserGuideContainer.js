import { connect } from 'react-redux';

import UserGuide from '../../components/reprice/UserGuide.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ currentUser, Setting }) => ({ currentUser, Setting });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(UserGuide);
