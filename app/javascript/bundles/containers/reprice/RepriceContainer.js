import { connect } from 'react-redux';

import AddStrategyForm from '../../components/reprice/GridNew.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ Strategies, Products, Setting, currentUser }) => ({ Strategies, Products, Setting, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(AddStrategyForm);
