import { connect } from 'react-redux';

import Products from '../../components/reprice/Products.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ reprice, current_user: currentUser }) => ({ ...reprice, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Products);
