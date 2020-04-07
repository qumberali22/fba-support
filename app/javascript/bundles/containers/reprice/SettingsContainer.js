import { connect } from 'react-redux';

import Settings from '../../components/reprice/Settings.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ Strategies, Products, currentUser }) => ({ Strategies, Products, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Settings);
