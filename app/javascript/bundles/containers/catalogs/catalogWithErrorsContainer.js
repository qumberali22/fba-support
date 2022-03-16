import { connect } from 'react-redux';
import Grid from '../../components/catalogs/catalogWithErrors/Grid.jsx';
import * as actions from '../../actions/catalog/catalogWithErrors';
import { withRouter } from 'react-router';

const mapStateToProps = ({ invalidCatalogs }) => {
    return invalidCatalogs;
}

export default connect(mapStateToProps, actions, null, { forwardRef: true })((withRouter(Grid)));
