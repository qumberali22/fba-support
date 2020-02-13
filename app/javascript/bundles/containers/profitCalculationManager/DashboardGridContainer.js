import { connect } from 'react-redux';
import Grid from '../../components/profitCalculationManager/DashboardGrid.jsx';
import * as actions from '../../actions/profitCalculationManager/dashboard';

const mapStateToProps = ({ profitCalculationManagerDashboard, currentUser }) => ({
  ...profitCalculationManagerDashboard, currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
