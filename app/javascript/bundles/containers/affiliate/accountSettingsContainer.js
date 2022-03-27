import { connect } from 'react-redux';
import Grid from '../../components/affiliate/AccountSettingsGrid.jsx';
import * as actions from '../../actions/affiliateAccountSettings';

const mapStateToProps = ({
  affiliateAccountSettings,
  currentUser
}) => ({
  affiliateAccountSettings,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
