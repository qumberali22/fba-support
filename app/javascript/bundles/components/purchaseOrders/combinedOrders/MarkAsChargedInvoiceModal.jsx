import React, { useState } from 'react';
import { round } from 'lodash';
import { Modal, InputNumber, Button, Form, Table, Input, Select, List, notification, Tooltip } from 'antd';
import { getPaymentPDF } from '../../../../utils/invoices/poInvoice';
import axios from 'axios';

const { Option } = Select;

const getPreSignedUrl = (invoice_name) => {
  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/presigned_url`,
    params: {
      file_name: invoice_name
    }
  }).then(({ data }) => {
    const { url } = data || {};
    const urls = url.split('?');

    if (!urls || !urls.length) {
      throw new Error('Presigned URL not found');
    }

    return { presignedUrl: urls[0] };
  })
};

const handleFileObjectToBuffer = (invoicePdf) => {
  const lts = invoicePdf.split(',')[1];
  const buffer = Buffer.from(lts, 'base64')
  return buffer;
};

const uploadToS3 = ({ url, buffer, type, name }) => {
  const { presignedUrl } = url || {};

  return axios({
    method: 'PUT',
    url: presignedUrl,
    data: buffer,
    headers: {
      'ContentEncoding': 'base64',
      'Content-Type': type
    },
  }).then(({ data }) => {
    return true
  }).catch((error) => {
    return false
  });
};

function convertImgToBase64(url, callback, outputFormat) {
  return new Promise((resolve, reject) => {
    if (!url) {
      reject(url);
      return;
    }
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    var img = new Image;
    img.crossOrigin = 'Anonymous';
    img.onload = function () {
      canvas.height = img.height;
      canvas.width = img.width;
      ctx.drawImage(img, 0, 0);
      var dataURL = canvas.toDataURL(outputFormat || 'image/jpeg');
      callback.call(this, dataURL);
      // Clean up
      canvas = null;
      resolve(dataURL);
    };
    img.src = url;
  })
};

const handleSubmit = (e, props, setMarkAsChargedInvoiceModal, balanceDue, credit_amount, sourceCharge, notes) => {
  e.preventDefault();
  if (sourceCharge && notes) {
    const { markInvoiceAsCharged, drawerExtras, subGridApi, nodeReference, setDrawerExtras, mainGridNodeReference, gridApi } = props;
    const { pending_po_index_id: pendingPoIndexId } = drawerExtras;

    const { pending_po_index: pending_pos, pendingPoIndex, getDistributionDetails, saveApprovedInvoiceUrl, setConvertingImageToBase64 } = props || {};
    const { vendor, po_code, po_name, invoice_urls } = pendingPoIndex || {};
    const { user } = vendor || {};
    const { company, id: userId } = user || {};

    const pendingPoData = {
      user: {
        name: user?.full_name,
        company: company?.name
      },
      po_name: po_code || po_name,
      pending_pos
    };

    let type = 'application/pdf';
    let invoice_version = invoice_urls.length + 1;
    let name = `Payment_Invoice_${userId}_${po_name || po_code}_${invoice_version}.pdf`;

    setMarkAsChargedInvoiceModal(false);
    markInvoiceAsCharged({
      amount: round(Number(balanceDue), 2),
      pendingPoIndexId,
      credit: credit_amount,
      source: sourceCharge,
      note: notes
    }).then(({ payload } = {}) => {
      const { success } = payload || {};
      if (success) {
        const { pendingPoIndex, orderData } = payload;
        const { charged_amount, charged, charged_at } = pendingPoIndex;

        nodeReference.data.charged = charged;
        nodeReference.data.charged_amount = charged_amount;
        nodeReference.data.charged_at = charged_at;
        setDrawerExtras({
          ...drawerExtras,
          charged,
          charged_amount,
          charged_at
        });

        subGridApi.refreshCells({
          rowNodes: [nodeReference],
          force: true
        });

        getDistributionDetails({ pending_po_index_id: pendingPoIndexId }).then(({ payload } = {}) => {
          const { distribution } = payload || {};
          const { distribution_logo, distribution_name, distribution_address, company_address } = distribution || {};

          let img64;
          const distributionData = {
            distribution_logo: img64,
            distribution_name,
            distribution_address,
            company_address
          }

          let qb_chargement = balanceDue - credit_amount;
          let remainingCredit = qb_chargement < 0 ? `${-qb_chargement}` : '0';
          const paymentData = {
            creditAmount: `$${credit_amount ? credit_amount?.toFixed(2) : 0}`,
            bankAccount: 'N/A',
            totalAmount: `$${credit_amount ? (qb_chargement > 0 ? qb_chargement?.toFixed(2) : 0) : balanceDue?.toFixed(2)}`,
            chargedTime: moment().format('DD, MMMM YYYY hh:mm'),
            remainingCredit,
            isAddSurchargePercentage: true
          };

          setConvertingImageToBase64(true);
          convertImgToBase64(distribution_logo, (base_url) => { img64 = base_url })
            .then(() => {
              distributionData.distribution_logo = img64;
              const { pdfDoc } = getPaymentPDF({ pendingPoData, distributionData, paymentData });
              const invoicePdf = pdfDoc.output('datauristring');

              getPreSignedUrl(name).then((url) => {
                const buffer = handleFileObjectToBuffer(invoicePdf);
                uploadToS3({ url, buffer, type, name })
                  .then(() => saveApprovedInvoiceUrl({ url, pendingPoIndexId, invoice_urls }).then(() => setConvertingImageToBase64(false)));
              }).catch((error) => {
                console.log({ error });
                setConvertingImageToBase64(false);
              })
            }).catch((error) => {
              if (error) {
                notification.error({
                  message: "Get Payment PDF",
                  description: 'Something went wrong !!',
                  top: 65,
                });
                console.log({ error })
                setConvertingImageToBase64(false);
              }
              else {
                const { pdfDoc } = getPaymentPDF({ pendingPoData, distributionData, paymentData });
                const invoicePdf = pdfDoc.output('datauristring');

                getPreSignedUrl(name).then((url) => {
                  const buffer = handleFileObjectToBuffer(invoicePdf);
                  uploadToS3({ url, buffer, type, name })
                    .then(() => saveApprovedInvoiceUrl({ url, pendingPoIndexId, invoice_urls }).then(() => setConvertingImageToBase64(false)));
                }).catch((error) => {
                  console.log({ error });
                  setConvertingImageToBase64(false);
                })
              }
            });
        });
      }
    });
  } else {
    notification.error({
      message: 'Validation Error',
      description: 'Please Fill the fields',
      top: 65
    })
  }
};

const InvoiceModal = (props) => {
  const [chargeSources, setChargeSources] = useState(['Credit Card', 'ACH', 'Wire', 'Credit Used']);
  const [notes, setNotes] = useState('');
  const [sourceCharge, setSourceCharge] = useState('');

  const { isMarkAsChargedInvoiceModalOpen, setMarkAsChargedInvoiceModal } = props;
  const { drawerExtras, form } = props;
  const { po_name: poName, user, balanceDue } = drawerExtras || {};
  const { credit_amount } = user || {};
  let qb_chargement = balanceDue - credit_amount

  const notesChangeHandler = ({ target: { value } }) => {
    setNotes(value);
  }

  const chargeSourceChangeHandler = (selectedOptionValue) => {
    setSourceCharge(selectedOptionValue);
  }

  const chargeMethodSelection = chargeSources.map((text, index) => {
    return (
      <Option key={index} value={text} label={text}>{text}</Option>
    )
  })


  return (
    <div>
      <Modal
        title={
          <p style={{ marginBottom: '-4px' }}>
            Mark Invoice for <b>{poName}</b> as Charged
          </p>
        }
        width='60%'
        destroyOnClose={true}
        footer={null}
        maskClosable={false}
        visible={isMarkAsChargedInvoiceModalOpen}
        onCancel={() => {
          setMarkAsChargedInvoiceModal(false);
        }}
      >
        <List size="small" >
          <List.Item>
            <List.Item.Meta
              title={`Current User Credit: ${credit_amount ? `${credit_amount}` : `${0}`}`}
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              title={`Total Sales Confirmation Amount: ${balanceDue ? `$${balanceDue?.toFixed(2)}` : `$${0}`}`}
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              title={`Amount needs to be Charged from QB: ${credit_amount ? (qb_chargement > 0 ? `$${qb_chargement?.toFixed(2)}` : `$${0}`) : `$${balanceDue?.toFixed(2)}`}`}
            />
          </List.Item>
          <List.Item style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <Select
                getPopupContainer={trigger => trigger.parentNode}
                showSearch
                allowClear
                style={{ width: '20rem', marginLeft: '0.3rem' }}
                optionFilterProp="label"
                placeholder='Select Source Charge'
                onChange={chargeSourceChangeHandler}
              >
                {chargeMethodSelection}
              </Select>
            </div>
            <div style={{ display: 'inline-block' }}>
              <Input
                addonBefore="Charge Note"
                onChange={notesChangeHandler}
              />
            </div>
          </List.Item>
        </List>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <Tooltip title={!notes || !sourceCharge ? 'Please Fill the Inputs' : ""}>
            <Button type="primary" disabled={!notes || !sourceCharge} onClick={(e) => handleSubmit(e, props, setMarkAsChargedInvoiceModal, balanceDue, credit_amount, sourceCharge, notes)}>
              Mark as Charged
            </Button>

          </Tooltip>
        </div>
      </Modal>
    </div>
  );
};

const WrappedComponentWithForm = Form.create({ name: 'simple_form' })(InvoiceModal);

export default WrappedComponentWithForm;