import { connect } from 'react-redux';
import UploadDropShip from '../../components/dropShips/uploadDropShip.jsx';
import * as actions from '../../actions/dropShip/uploadDropShip';

const mapStateToProps = ({
  dropShip,
  currentUser
}) => ({ dropShip, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(UploadDropShip);
