import { connect } from 'react-redux';
import Upload from '../../components/dropShips/Upload.jsx';
import * as actions from '../../actions/dropShip/uploadDropShip';

const mapStateToProps = ({
  dropShipUpload,
  currentUser
}) => ({ dropShipUpload, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Upload);
