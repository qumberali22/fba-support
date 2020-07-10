import { connect } from 'react-redux';

import ProductsListing from '../../components/reprice/ProductsListing.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ Strategies, Products, Setting, currentUser }) => ({ Strategies, Products, Setting, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(ProductsListing);
