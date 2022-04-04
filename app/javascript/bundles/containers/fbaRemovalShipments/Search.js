import { connect } from 'react-redux';
import Search from '../../components/fbaRemovalShipments/Search.jsx';
import * as actions from '../../actions/fbaRemovalShipments/grid';

const mapStateToProps = ({ fbaremovalshipments }) => (fbaremovalshipments);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Search);
