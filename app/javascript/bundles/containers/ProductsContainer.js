import { connect } from 'react-redux';
import Grid from '../components/products/Grid';
import * as actions from '../actions/products';
// import * as repricerProductAction from '../actions/reprice';

// const mapStateToProps = ({ products, currentUser, Strategies, Products, Setting }) => ({
//   ...products,
//   currentUser,
//   Strategies, 
//   Products, 
//   Setting
// });

const mapStateToProps = ({ products, currentUser }) => ({
  ...products,
  currentUser
});

// export default connect(mapStateToProps, { ...actions, ...repricerProductAction }, null, { forwardRef: true })(Grid);
export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
