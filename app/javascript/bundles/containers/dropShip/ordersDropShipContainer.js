import { connect } from 'react-redux';
import Orders from '../../components/dropShips/Orders.jsx';
import * as actions from '../../actions/dropShip/ordersDropShip';

const mapStateToProps = ({
 dropShipOrders
}) => (dropShipOrders);


export default connect(mapStateToProps, actions, null, { forwardRef: true })(Orders);