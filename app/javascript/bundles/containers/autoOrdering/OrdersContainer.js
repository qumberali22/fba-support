import { connect } from 'react-redux';
import Orders from '../../components/autoOrdering/Orders.jsx';
import * as actions from '../../actions/autoOrdering/orders.js';
import * as supplierActions from '../../actions/autoOrdering/suppliers';

const mapStateToProps = ({ suppliers, orders, currentUser }) => {
  return ({ suppliers, orders, currentUser })
};

export default connect(mapStateToProps, {...actions, ...supplierActions}, null, { forwardRef: true })(Orders);
