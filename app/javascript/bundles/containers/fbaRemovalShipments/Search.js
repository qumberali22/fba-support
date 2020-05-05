import { connect } from 'react-redux';
import Search from '../../components/fbaRemovalShipments/ScanPdf417';
import * as actions from '../../actions/fbaRemovalShipments/grid';

const mapStateToProps = ({ fbaremovalshipments }) => (fbaremovalshipments);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Search);
