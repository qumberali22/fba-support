import { connect } from 'react-redux';

import DashboardComponent from '../../components/reprice/dashboard.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ Dashboard, currentUser }) => ({ Dashboard, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(DashboardComponent);
