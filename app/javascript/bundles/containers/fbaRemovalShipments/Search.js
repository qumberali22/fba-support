import { connect } from 'react-redux';
import Search from '../../components/fbaRemovalShipments/Search';
import * as actions from '../../actions/fbaRemovalShipments';

const mapStateToProps = ({ fbaremovalshipments }) => (fbaremovalshipments);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Search);
