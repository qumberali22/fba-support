import { connect } from 'react-redux';
import Orders from '../../components/autoOrdering/Orders.jsx';
import * as actions from '../../actions/autoOrdering/orders.js';

const mapStateToProps = ({ orders, currentUser }) => {
  return ({ orders, currentUser })
};

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Orders);
