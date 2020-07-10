import { connect } from 'react-redux';

import PriceHistory from '../../components/reprice/PriceHistory.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ History, Setting, currentUser }) => ({ History, Setting, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(PriceHistory);
