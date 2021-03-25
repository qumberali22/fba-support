import { connect } from 'react-redux';
import CreditCards from '../../components/autoOrdering/CreditCards.jsx';
import * as actions from '../../actions/autoOrdering/creditCards.js';

const mapStateToProps = ({ upload, currentUser }) => {
  return ({ ...upload, currentUser })
};

export default connect(mapStateToProps, actions, null, { forwardRef: true })(CreditCards);
