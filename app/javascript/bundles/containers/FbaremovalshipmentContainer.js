import { connect } from 'react-redux';
import Grid from '../components/fbaRemovalShipments/Grid';
import * as actions from '../actions/fbaremovalshipment';

const mapStateToProps = ({ fbaremovalshipments }) => (fbaremovalshipments);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
