import { connect } from 'react-redux';
import Grid from '../components/products/Grid';
import * as actions from '../actions/products';

const mapStateToProps = ({ products }) => (products);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
