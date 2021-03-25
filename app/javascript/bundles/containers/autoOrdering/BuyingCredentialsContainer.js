import { connect } from 'react-redux';
import BuyingCredentials from '../../components/autoOrdering/BuyingCredentials.jsx';
import * as actions from '../../actions/autoOrdering/credentials.js';

const mapStateToProps = ({ upload, currentUser }) => {
  return ({ ...upload, currentUser })
};

export default connect(mapStateToProps, actions, null, { forwardRef: true })(BuyingCredentials);
