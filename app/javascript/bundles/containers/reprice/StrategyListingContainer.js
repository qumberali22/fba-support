import { connect } from 'react-redux';

import StrategyListing from '../../components/reprice/StrategyListing.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ Strategies, Products, currentUser }) => ({ Strategies, Products, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(StrategyListing);
