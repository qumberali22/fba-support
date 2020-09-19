import { connect } from 'react-redux';
import Grid from '../../components/dropShips/Grid.jsx';
import * as actions from '../../actions/dropShip/dropShipGrid';

const mapStateToProps = ({
  dropShipGrid
}) => ({ dropShipGrid });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
