import { connect } from 'react-redux';
import BuyingCredentials from '../../components/autoOrdering/BuyingCredentials.jsx';
import * as credentialActions from '../../actions/autoOrdering/buyingCredentials.js';
import * as cardActions from '../../actions/autoOrdering/creditCards.js';

const mapStateToProps = ({ creditCard, credentials, currentUser }) => {
  return ({ creditCard, credentials, currentUser });
};

export default connect(mapStateToProps, { ...cardActions, ...credentialActions }, null, { forwardRef: true })(BuyingCredentials);
