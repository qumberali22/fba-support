import { connect } from 'react-redux';
import Grid from '../components/products/Grid';
import * as actions from '../actions/products';
import * as repricerProductAction from '../actions/reprice';

const mapStateToProps = ({ products, currentUser, Products }) => {
  return {
    ...products,
    currentUser: currentUser.current_User,
    isRepricerDataSynced: currentUser.isRepricerDataSynced,
    Products,
  }
};

export default connect(mapStateToProps, { ...actions, ...repricerProductAction }, null, { forwardRef: true })(Grid);
