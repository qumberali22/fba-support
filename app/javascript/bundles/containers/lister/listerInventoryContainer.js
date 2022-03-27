import { connect } from 'react-redux';
import * as actions from '../../actions/lister/inventory';
import Grid from '../../components/lister/Inventory.jsx';

const mapStateToProps = ({ inventory, currentUser }) => ({ ...inventory, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid)