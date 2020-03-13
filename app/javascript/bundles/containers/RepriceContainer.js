import { connect } from 'react-redux';

import Grid from '../components/reprice/Grid.jsx';
import * as actions from '../actions/reprice';

const mapStateToProps = ({ reprice, current_user: currentUser }) => ({ ...reprice, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
