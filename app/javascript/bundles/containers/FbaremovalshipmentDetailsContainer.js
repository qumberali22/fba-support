import { connect } from 'react-redux';
import removalsDetailsPage from '../components/fbaRemovalShipments/fbaRemovalDetails';
import * as actions from '../actions/fbaremovalshipmentdetail';

const mapStateToProps = ({ fbaremovalshipments }) => (fbaremovalshipments);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(removalsDetailsPage);
