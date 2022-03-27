import { connect } from 'react-redux';
import Grid from '../components/customerInvoices/Grid.jsx';
import * as actions from '../actions/customerInvoices';
import { getShipmentInvoiceSettingDetails, convertImgToBase64 } from '../actions/affiliateAccountSettings';

const mapStateToProps = ({ customerInvoices, current_user_role, current_user_id, affiliateAccountSettings, pdf_image_url }) => ({ customerInvoices, current_user_role, current_user_id, affiliateAccountSettings, pdf_image_url });

export default connect(mapStateToProps, { ...actions, getShipmentInvoiceSettingDetails, convertImgToBase64 }, null, { forwardRef: true })(Grid);
