import { connect } from 'react-redux';
import removalsDetailsPage from '../../components/fbaRemovalShipments/Details.jsx';
import * as actions from '../../actions/fbaRemovalShipments/details';

const mapStateToProps = ({ removalDetails }) => (removalDetails);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(removalsDetailsPage);
