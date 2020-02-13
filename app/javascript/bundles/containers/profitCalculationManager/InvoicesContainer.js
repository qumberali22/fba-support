import { connect } from 'react-redux';
// eslint-disable-next-line import/no-unresolved
import Grid from '../../components/profitCalculationManager/AffiliateInvoicesGrid.jsx';
import * as actions from '../../actions/profitCalculationManager/affiliateInvoices';

const mapStateToProps = ({
  affiliateInvoices, currentUser
}) => ({ affiliateInvoices, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
