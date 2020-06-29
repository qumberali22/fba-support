import { connect } from 'react-redux';
import Grid from '../components/products/Grid';
import * as actions from '../actions/products';

const mapStateToProps = ({ products, currentUser }) => ({
    ...products,
    currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
