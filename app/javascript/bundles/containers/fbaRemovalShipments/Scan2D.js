import { connect } from 'react-redux';
import Search from '../../components/fbaRemovalShipments/ScanPdf417.jsx';
import * as actions from '../../actions/fbaRemovalShipments/grid';

const mapStateToProps = ({ }) => ({});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Search);
