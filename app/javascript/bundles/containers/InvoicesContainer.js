import { connect } from 'react-redux';
import Grid from '../components/invoices/Grid.jsx';
import * as actions from '../actions/invoices';
import { getShipmentInvoiceSettingDetails, convertImgToBase64 } from '../actions/affiliateAccountSettings';

const mapStateToProps = ({ invoices, affiliateAccountSettings }) => ({ invoices, affiliateAccountSettings });

export default connect(mapStateToProps, { ...actions, getShipmentInvoiceSettingDetails, convertImgToBase64 }, null, { forwardRef: true })(Grid);
