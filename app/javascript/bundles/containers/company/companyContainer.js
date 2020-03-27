import { connect } from "react-redux";
// import Grid from '../../components/affiliate/UsersGrid';
import Grid from '../../components/companies/Grid';
import * as actions from '../../actions/company';
import AddressForm from "../../components/companies/AddressForm";

const mapStateToProps = ({ companies, currentUser }) => ({
  companies,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(
  Grid
);
