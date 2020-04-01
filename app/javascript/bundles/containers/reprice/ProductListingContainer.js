import { connect } from 'react-redux';

import Products from '../../components/reprice/Products.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ Strategies, Products, current_user: currentUser }) => ({ Strategies, Products, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Products);
