import { connect } from 'react-redux';

import Settings from '../../components/reprice/Settings.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ Strategies, Setting, currentUser, Products }) => ({ Strategies, Setting, currentUser, Products });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Settings);
