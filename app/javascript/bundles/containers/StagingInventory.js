import { connect } from 'react-redux';
import Grid from '../components/stagingInventory/Grid.jsx';
import * as actions from '../actions/stagingInventory';

const mapStateToProps = ({ stagingInventory }) => stagingInventory;

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
