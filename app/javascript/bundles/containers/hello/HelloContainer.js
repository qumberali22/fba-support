import { connect } from "react-redux";
// import Grid from '../../components/affiliate/UsersGrid';
import Hello from '../../components/hello/Hello';
import * as actions from '../../actions/hello';

const mapStateToProps = ({ hello, currentUser }) => ({
  hello,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(
  Hello
);
