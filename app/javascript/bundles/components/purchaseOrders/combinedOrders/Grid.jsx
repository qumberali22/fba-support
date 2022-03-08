import React, { useEffect, useState } from 'react';
import _, { round, isEmpty, extend } from 'lodash';
import downloadCsv from 'download-csv';
import { Spin, Pagination, PageHeader, Input, Row, Col, Button, Tooltip, Icon, notification, Tag, Modal, Upload, Select, Switch, Badge, message, Popover } from 'antd';
import FileSaver from 'file-saver'
import axios from 'axios';
import moment from 'moment';
import { AgGridReact } from 'ag-grid-react';
import { formatDefaultCurrency } from '../../../../utils/format';

import combinedOrderPoColumns from '../../../constants/combinedOrderPos';

import { exportAsXlsx } from '../../../actions/utils/export';
import { getPreviewForPDF, updatePdfPreview } from '../../../../utils/invoices/poInvoice';
import { exportCreditAmountSummaryAsXlsx } from '../../../actions/utils/export';

import AttachPoModal from './AttachPoModal.jsx';
import PendingPoDrawer from './PendingPoDrawer.jsx';
import InvoicePdfDrawer from './InvoicePdfDrawer.jsx';
import CreditSummayDrawer from './CreditSummayDrawer.jsx';
import PendingPosDrawer from './PendingPosDrawer.jsx';
import PaymentStatusModal from './PaymentStatusModal.jsx';

const { confirm } = Modal;
const { Option } = Select;
message.config({ top: 60 });

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};

let gridApi;
let columnApi;
let subGridApi;

let orderIdValue;
let parentGridNodeReference;
let nodeToBeUpdated;

const formatAmount = (amount) => {
  let value = 0;
  if (amount == null) {
    value = `$${round(value, 2).toFixed(2)}`;
  }
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const refreshGrid = (props) => {
  const { getStatsByOrderId } = props;
  getStatsByOrderId();
}

const onPageSizeChange = (current, pageSize, props) => {
  const { setPageNumber, setPageSize, getStatsByOrderId } = props;
  setPageNumber(1);
  setPageSize(pageSize);
  getStatsByOrderId();
}

const onPageChange = (pageNumber, props) => {
  const { setPageNumber, getStatsByOrderId } = props;
  setPageNumber(pageNumber);
  getStatsByOrderId();
}

const defaultColDef = {
  resizable: true,
  sortable: false
}

const gridReady = (params) => {
  window.grid = params;
  gridApi = params.api;
  columnApi = params.columnApi;
}

const subGridReady = (params) => {
  subGridApi = params.api;
}

const poStatusUpdate = (params, props) => {
  const { updatePendingPoIndices } = props;
  let { newValue, oldValue, colDef, node } = params;
  let { field } = colDef;
  const { pending_po_index_id } = params.data;
  if (newValue == 'N/A') {
    newValue = '';
  }
  const pending_po_index = {};
  pending_po_index[field] = newValue;
  let isValueChanged = false;
  if (newValue || newValue == '') {
    newValue = newValue;
    oldValue = oldValue;
    params.data[field] = newValue;
    isValueChanged = true;
    updatePendingPoIndices({
      id: pending_po_index_id,
      updateObj: pending_po_index,
    }).then(({ payload }) => {
      if (payload) {
        node.data.pending_status = payload.pending_po_index.pending_status;
        subGridApi.redrawRows({
          rowNodes: [node]
        });
      }
    });
  }

  return isValueChanged;
};

const onKeywordFilterChange = _.debounce(function (event, props) {
  const { setKeywordFilter, setPageNumber, getStatsByOrderId } = props;
  const keyword = event.target.value;
  setKeywordFilter(keyword);
  setPageNumber(1);
  getStatsByOrderId();
}, 500)

const onShipToAddressChange = (props, params, id, company_address_id) => {
  const { updatePendingPoIndices } = props;

  if (company_address_id) {
    updatePendingPoIndices({
      id,
      updateObj: { company_address_id },
      changeWarehouse: true
    }).then(({ payload }) => {
      if (payload && payload.success) {
        notification.success({
          message: "Address",
          description: 'Ship To Address updated successfully.',
          top: 65,
        });
        const { node } = params;
        node.data.ship_to = payload.pending_po_index.ship_to;
        subGridApi.refreshCells({
          rowNodes: [node],
          force: true
        });
      }
    }).catch(() => {
      const { node } = params;
      node.data.ship_to = node.data.ship_to;
      subGridApi.refreshCells({
        rowNodes: [node],
        force: true
      });
    });
  }
};

const handleCopyToClipboard = (text) => {
  navigator.clipboard.writeText(text)
    .then(() => message.success('Copied Invoice Link'))
    .catch((err) => message.error(err.message));
}

const detailCellRendererParams = (props, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference, setMainGridNodeReference, setCreditSummaryDrawerVisible, setIsPendingPoDrawerOpen, setveiwPendingPos, setPendingPOSData, setPendingPoIndexId, setConvertingImageToBase64, setDownloadApprovedInvoices, setIsPaymentStatusModalVisible, setPaymentStatusObj) => {
  return [
    {
      headerName: 'PO #',
      field: 'po_name',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Distro Cost',
      children: [
        {
          headerName: 'Ordered',
          field: 'distro_cost',
          width: 90,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Received',
          field: 'distro_received_cost',
          width: 100,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        }
      ]
    },

    {
      headerName: 'Vendor',
      field: 'vendor.name',
      width: 100,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'User',
      field: 'user.name',
      width: 120,
      cellRenderer: ({ value }) => value && value.trim() ? value : 'N/A'
    },
    {
      headerName: 'Warehouse',
      field: 'ship_to',
      width: 130,
      cellRendererFramework: (params) => {
        const { value, data } = params;
        const { id: defaultCompanyAddressId } = value || {};
        const {
          ship_to_addresses,
          pending_po_index_id: pendingPoIndexId,
          warehouse_received_quantity_in_units: warehouseReceivedQuantity
        } = data;

        let addressList = [];
        if (ship_to_addresses && ship_to_addresses.length) {
          addressList = ship_to_addresses.map(({ id, title }) => {
            return (
              <Option key={id} value={id}>
                {title}
              </Option>
            );
          });
        }

        const isWarehouseDropdownDisabled = (!(warehouseReceivedQuantity <= 0 || (!warehouseReceivedQuantity))) ? true : false;
        return (
          <Tooltip title={isWarehouseDropdownDisabled ? 'You cant change warehouse as some items already received at current warehouse.' : null}>
            <Select
              disabled={isWarehouseDropdownDisabled}
              size='small'
              getPopupContainer={trigger => trigger.parentNode}
              style={{ width: '230px' }}
              placeholder='Select Ship To'
              defaultValue={defaultCompanyAddressId}
              onChange={(company_address_id) => onShipToAddressChange(props, params, pendingPoIndexId, company_address_id)}>
              {addressList}
            </Select>
          </Tooltip>
        )
      }
    },
    {
      headerName: 'Credit Amount',
      field: 'user.credit_amount',
      width: 130,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: "PO Status",
      field: "pending_status",
      width: 120,
      editable: true,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: ['N/A', 'Sent', 'Confirmed', 'Payment', 'Inbound', 'Invoice', 'Completed'],
      },
      exportRenderer: ({ value }) => value || 'N/A',
      cellRendererFramework: (params) => {
        const { value } = params;
        if (value && value !== 'N/A') {
          return (
            <div>
              <Tag
                color={
                  value === "Completed"
                    ? "#23C220"
                    : value === "Invoice"
                      ? "#3033F7"
                      : value === "Inbound"
                        ? "#E53838"
                        : value === "Payment"
                          ? "#9A34EA"
                          : value === "Confirmed"
                            ? "#EF62DE"
                            : "#40A2FF"
                }
              >
                {value}
              </Tag>
              <Icon type="edit" />
            </div>
          );
        }
        return <div>
          N/A
          <Icon style={{ float: 'right', fontSize: '14px', marginTop: '5px' }} type="edit" />
        </div>;
      },
      valueSetter: (params) => poStatusUpdate(params, props),
    },
    {
      headerName: 'Invoice Status',
      field: 'invoice_status',
      width: 125,
      cellRendererFramework: ({ value }) => {
        return (
          <div style={{ textAlign: 'center' }}>
            {value === 'PAID' && <Tag color='green'>PAID</Tag>}
            {value === 'UNPAID' && <Tag color='orange'>UNPAID</Tag>}
            {value === 'FAILED' && <Tag color='red'>FAILED</Tag>}
            {value === 'REQUESTED' && <Tag color='yellow'>REQUESTED</Tag>}
          </div>
        );
      }
    },
    {
      headerName: 'Charged Amount',
      field: 'charged_amount',
      width: 150,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Invoice Approved At',
      field: 'invoice_approved_at',
      width: 210,
      cellRenderer: ({ value }) => value ? moment(value).format('LL - hh:mm A') : 'N/A'
    },
    // {
    //   headerName: 'Credit Memo Issued',
    //   field: 'is_credit_added',
    //   width: 160,
    //   exportRenderer: ({ value }) => value ? 'TRUE' : 'FALSE',
    //   cellRendererFramework: ({ value }) => {
    //     return (
    //       <div>
    //         <Tag color={value ? '#2BBE0A' : '#FF2E2E'}>{value ? 'TRUE' : 'FALSE'}</Tag>
    //       </div>
    //     );
    //   }
    // },
    {
      headerName: 'Vendor Order',
      children: [
        {
          headerName: 'Cost',
          field: 'order_cost',
          width: 120,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'order_quantity',
          width: 125,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : '0'
        },
      ]
    },

    {
      headerName: 'Stripe Fees',
      field: 'order_cost',
      width: 130,
      cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value: value * 3.5 * 0.01 }) : 'N/A'
    },
    {
      headerName: 'Vendor Invoice',
      children: [
        {
          headerName: 'Cost',
          field: 'invoiced_cost',
          width: 120,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'invoiced_quantity',
          width: 120,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : '0'
        },
      ]
    },
    {
      headerName: 'Warehouse Pending',
      children: [
        {
          headerName: 'Cost',
          field: 'warehouse_pending_cost_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'warehouse_pending_quantity_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : '0'
        },
      ]
    },
    {
      headerName: 'Warehouse Received',
      children: [
        {
          headerName: 'Cost',
          field: 'warehouse_received_cost_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'warehouse_received_quantity_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : '0'
        },
        {
          headerName: 'Profit',
          field: 'warehouse_received_profit',
          width: 120,
          cellRenderer: ({ value }) => (value && (value >= 0)) ? `$${value}` : '$0'
        },
      ]
    },
    {
      headerName: 'Warehouse Shipped',
      children: [
        {
          headerName: 'Cost',
          field: 'shipped_to_amz_cost_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'shipped_to_amz_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : '0'
        },
        {
          headerName: 'Profit',
          field: 'warehouse_shipped_profit',
          width: 120,
          cellRenderer: ({ value }) => (value && (value >= 0)) ? `$${value}` : '$0'
        },
      ]
    },
    {
      headerName: 'Amazon Received',
      children: [
        {
          headerName: 'Cost',
          field: 'amz_received_cost_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'amz_received_quantity_in_units',
          width: 120,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : '0'
        },
        {
          headerName: 'Profit',
          field: 'amz_received_profit',
          width: 120,
          cellRenderer: ({ value }) => (value && (value >= 0)) ? `$${value}` : '$0'
        },
      ]
    },
    {
      headerName: 'Actions',
      field: 'actions',
      pinned: 'right',
      width: 320,
      cellRendererFramework: (params) => {
        const { data, node } = params;
        const { charged, qb_charge_id, invoice_approved_at, user, po_name, invoice_urls, pending_po_index_id, pending_pos, fulfilled_to_work_order } = data;
        const { id } = user;
        const { getApprovedData, fetchingApprovedInvoices, getPendingPos, emailClientToChargePayment, getPaymentStatus, getDistributionDetails } = props;
        let pdfData = data;
        let downloadDisabled = invoice_urls.length > 0 ? false : true;
        const { origin } = window.location;
        let paymentLink = `${origin}/react/charge_client/${pending_po_index_id}`;

        return (
          <div style={{ textAlign: 'center' }}>
            {
              !isEmpty(data) &&
              <div>
                <Tooltip title="Edit Distro Cost">
                  <Button size="small" onClick={() => openPendingPoDrawer(props, data, setDrawerExtras, setIsPendingPoDrawerOpen, node)}>
                    <Icon type="edit" />
                  </Button>
                </Tooltip>
                <Tooltip title={fulfilled_to_work_order ? "The PO is Fulfilled to Work Order" : "Create Work Order"}>
                  <Button
                    style={{ marginLeft: "5px" }}
                    icon="file-add"
                    disabled={fulfilled_to_work_order}
                    size="small"
                    onClick={() => openPendinPosDrawer(props, data, node, setveiwPendingPos, setPendingPOSData, setPendingPoIndexId)}
                  />
                </Tooltip>
                <Tooltip title='Sales Confirmation'>
                  <Button onClick={() => {
                    getDistributionDetails({ pending_po_index_id }).then(({ payload } = {}) => {
                      const { distribution } = payload || {};
                      handleViewPdf(props, data, node, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference, setConvertingImageToBase64, distribution);
                    });
                  }} size='small'>
                    <Icon theme='filled' style={{ color: '#FF3232' }} type='file-pdf' />
                  </Button>
                </Tooltip>
                <Tooltip title={charged !== true ? 'PO is not charged yet' : (invoice_approved_at === null ? 'Invoice' : 'Continuous Invoice')}>
                  <Button
                    loading={fetchingApprovedInvoices}
                    disabled={charged !== true}
                    style={{ marginLeft: 5 }}
                    onClick={() => {
                      if (invoice_approved_at !== null) {
                        getApprovedData(po_name, id).then(({ payload }) => {
                          const { items } = payload;
                          pdfData.pending_pos = items;
                          setNodeReference(node);
                          getDistributionDetails({ pending_po_index_id }).then(({ payload } = {}) => {
                            const { distribution } = payload || {};
                            handleViewSimplePdf(pdfData, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, invoice_urls, setConvertingImageToBase64, node, distribution);
                          });
                        })
                      } else {
                        setNodeReference(node);
                        getPendingPos(pending_po_index_id).then(({ payload }) => {
                          if (payload) {
                            const { pending_po_index } = payload || {};
                            pdfData.pending_pos = pending_po_index
                            getDistributionDetails({ pending_po_index_id }).then(({ payload } = {}) => {
                              const { distribution } = payload || {};
                              handleViewSimplePdf(pdfData, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, invoice_urls, setConvertingImageToBase64, node, distribution);
                            });
                          }
                        })
                      }
                    }}
                    size='small'>
                    <Icon theme='filled' style={{ color: '#959598' }} type='file' />
                  </Button>
                </Tooltip>
                {
                  !charged &&
                  <Tooltip title='Delete PO'>
                    <Button style={{ marginLeft: 5 }} onClick={() => handleDeleteOrder(data, props)} size='small'>
                      <Icon type="delete" theme="filled" style={{ color: '#FF3838' }} />
                    </Button>
                  </Tooltip>
                }
                <Tooltip title={downloadDisabled ? "No Invoice Is Approved against this PO" : "Download Approved Invoices"}>
                  <Button size="small" icon="download" disabled={downloadDisabled} onClick={() => handleClicked(invoice_urls, po_name, setDownloadApprovedInvoices)} />
                </Tooltip>
                <Tooltip title={downloadDisabled ? "No Link available as No Invoice Is Approved against this PO" : "Get Invoice Link(s)"}>
                  <Popover content={invoice_urls?.map((element) => {
                    return (
                      <div>
                        {element}
                        <Tooltip title='Copy Link'>
                          <Button size="small" icon="copy" style={{ marginLeft: 10 }} onClick={() => handleCopyToClipboard(element)} />
                        </Tooltip>
                      </div>
                    )
                  })} title="Approved Invoice Link(s)" trigger={!downloadDisabled ? "click" : ''}>
                    <Button size="small" icon="link" disabled={downloadDisabled} />
                  </Popover>
                </Tooltip>
                <Tooltip title={charged ? "No payment link available as PO is already charged" : "Get Payment Link"}>
                  <Popover content={
                    <div>
                      {paymentLink}
                      <Tooltip title='Copy Link'>
                        <Button size="small" icon="copy" style={{ marginLeft: 10 }} onClick={() => handleCopyToClipboard(paymentLink)} />
                      </Tooltip>
                    </div>
                  } title="Payment Link" trigger={!charged ? "click" : ''}>
                    <Button size="small" icon="link" disabled={charged} />
                  </Popover>
                </Tooltip>
                <Tooltip title={charged ? 'PO is already charged' : 'Send email to client for charges'}>
                  <Button size="small" icon="mail" disabled={charged} onClick={() => emailClientToChargePayment({ user_id: id, po_id: pending_po_index_id })} />
                </Tooltip>
                <Tooltip title={charged && qb_charge_id ? 'Verify Payment Status' : 'PO is not charged yet'}>
                  <Button size="small" disabled={!(charged && qb_charge_id)} icon="question-circle" onClick={() => {
                    getPaymentStatus({ pending_po_index_id }).then(({ payload } = {}) => {
                      if (payload) {
                        setPaymentStatusObj(payload)
                        setIsPaymentStatusModalVisible(true)
                      }
                    });
                  }} />
                </Tooltip>

                {/* {
                      (invoice_approved_at && charged) &&
                      <Tooltip title='Credit Memo'>
                        <Button style={{ marginLeft: 5 }} onClick={() => handleViewCreditMemoPdf(data, node, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference)} size='small'>
                          <Icon type="dollar-circle" theme="filled" style={{ color: '#40A9FF' }} />
                        </Button>
                      </Tooltip>
                    } */}
              </div>
            }
          </div>
        );
      },
    }
  ]
}

const openPendingPoDrawer = (props, data, setDrawerExtras, setIsPendingPoDrawerOpen, node) => {
  const { getPendingPos } = props || {}
  const { pending_po_index_id, po_name } = data || {}
  getPendingPos(pending_po_index_id).then(({ payload }) => {
    if (payload) {
      const { pending_po_index } = payload || {};
      nodeToBeUpdated = node;
      setDrawerExtras({
        drawerTitle: po_name || 'N/A',
        pending_pos: pending_po_index
      });
      setIsPendingPoDrawerOpen(true);

    }
  })
}



const handleClicked = (invoice_urls, po_name, setDownloadApprovedInvoices) => {
  setDownloadApprovedInvoices(true);
  const promises = invoice_urls && invoice_urls.map((url) => {
    return axios({
      method: 'GET',
      url,
      responseType: 'blob',
      headers: {
        'Content-Type': 'application/pdf',
        'Access-Control-Allow-Origin': '*'
      }
    }).catch((err) => {
      console.log({ err });
      setDownloadApprovedInvoices(false);
      notification.error({
        message: "Download Approved Invoices",
        description: 'Something went wrong !!',
        top: 65,
      });
    })
  })
  axios.all(promises).then((reponses) => {
    reponses.forEach((res, index) => {

      const { data } = res || {};
      if (data) {
        const blob = new Blob([data], { type: 'arraybuffer' });
        FileSaver.saveAs(blob, `${po_name}_invoice_${index}.pdf`);
      }
    });
  }).then(() => setDownloadApprovedInvoices(false)
  ).catch((err) => {
    console.log({ err });
    setDownloadApprovedInvoices(false)
    notification.error({
      message: "Download Approved Invoices",
      description: 'Something went wrong !!',
      top: 65,
    });
  });
}

const getPreSignedUrl = (invoice_name, invoice_type) => {
  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/presigned_url`,
    params: {
      file_name: invoice_name
    }
  })
    .then(({ data }) => {
      const { url } = data || {};
      const urls = url.split('?');

      if (!urls || !urls.length) {
        throw new Error('Presigned URL not found');
      }

      return { presignedUrl: urls[0] };
    })
}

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
  })
    .then(({ data }) => {
      return true
    })
    .catch((error) => {
      return false
    });
};
const handleFileObjectToBufferForTesting = (invoicePdf) => {
  const lts = invoicePdf.split(',')[1];
  const buffer = Buffer.from(lts, 'base64')
  return buffer;
}

const handleClickedForTesting = (props, setInvoicePDF, setIsPdfDrawerVisible) => {
  const { getInvoiceMissingOnS3, saveApprovedInvoiceUrl } = props;
  getInvoiceMissingOnS3().then(({ payload }) => {
    const { success, pos } = payload || {};
    if (success) {
      const validItems = pos;

      for (let i = 0; i < validItems.length; i++) {
        let item = validItems[i];
        const { items, user } = item;
        let name = `${item.user_id}_${item.po_code}_1.pdf`;
        let type = 'application/pdf';
        const pendingPoData = {
          pending_pos: items,
          po_name: item.po_code,
          user
        }

        const { previewPDF, balanceDue } = getPreviewForPDF({
          pendingPoData,
          isPdfSimple: true,
        });

        Promise.all([
          getPreSignedUrl(name, 'application/pdf')
        ]).then(([url]) => {
          const buffer = handleFileObjectToBufferForTesting(previewPDF);

          uploadToS3({
            url,
            buffer,
            type,
            name
          }).then(() => {
            saveApprovedInvoiceUrl({ url, pendingPoIndexId: item.id });
          })
        })
      }
    }
  })
}



const skipCreditSubCharge = (isSubChargeSkipped, pendingPoIndexId, nodeReference, drawerExtras, setDrawerExtras, setInvoicePDF, updatePendingPoIndices, setConvertingImageToBase64, distribution) => {
  const updateObj = {
    is_skip_surcharge: isSubChargeSkipped
  };
  updatePendingPoIndices({
    id: pendingPoIndexId,
    updateObj
  }).then(({ payload }) => {
    if (payload) {
      const pdfType = 'salesOrder'
      const pendingPoData = {
        ...drawerExtras,
        is_skip_surcharge: isSubChargeSkipped
      }

      const { distribution_logo, distribution_name, distribution_address, company_address } = distribution || {};

      let img64;
      const distributionData = {
        distribution_logo: img64,
        distribution_name,
        distribution_address,
        company_address
      }
      setConvertingImageToBase64(true);
      convertImgToBase64(distribution_logo, (base_url) => { img64 = base_url }).then(() => {
        distributionData.distribution_logo = img64;
        setConvertingImageToBase64(false);

        const { previewPDF, balanceDue } = updatePdfPreview({
          pendingPoData,
          isPdfSimple: false,
          isSubChargeSkipped,
          distributionData
        });
        setDrawerExtras({
          ...pendingPoData,
          balanceDue,
          pdfType
        });
        nodeReference.data.is_skip_surcharge = isSubChargeSkipped;
        subGridApi.redrawRows({
          rowNodes: [nodeReference]
        });
        setInvoicePDF(previewPDF);
      }).catch((error) => {
        setConvertingImageToBase64(false);
        if (error) {
          notification.error({
            message: "View Sales Confirmation PDF",
            description: 'Something went wrong !!',
            top: 65,
          });
          console.log({ error })
        }
        else {
          const { previewPDF, balanceDue } = updatePdfPreview({
            pendingPoData,
            isPdfSimple: false,
            isSubChargeSkipped,
            distributionData
          });
          setDrawerExtras({
            ...pendingPoData,
            balanceDue,
            pdfType
          });
          nodeReference.data.is_skip_surcharge = isSubChargeSkipped;
          subGridApi.redrawRows({
            rowNodes: [nodeReference]
          });
          setInvoicePDF(previewPDF);
        }
      })
    }
  }).catch((err) => console.log({ err }));
}

const openPendinPosDrawer = (props, data, node, setveiwPendingPos, setPendingPOSData, setPendingPoIndexId) => {

  nodeToBeUpdated = node;
  const { getPendingPos } = props;
  const { pending_po_index_id } = data || {};
  setPendingPoIndexId(pending_po_index_id);
  setveiwPendingPos(true);
  getPendingPos(pending_po_index_id).then(({ payload }) => {
    const { pending_po_index } = payload || {};
    setPendingPOSData(pending_po_index);
  })
}

const closePendingPOsDrawer = (props, setveiwPendingPos, pending_pos_data, getStatsByOrderId) => {
  const { setKeywordFilter } = props || {};
  const { po_code } = pending_pos_data || {};
  const po_id = nodeToBeUpdated?.data?.pending_po_index_id;

  setKeywordFilter(po_code);
  setveiwPendingPos(false);

  // getStatsByOrderId(po_id, po_code).then(({ payload }) => {
  //   const { records } = payload || {}
  //   if (records.length) {
  //     nodeToBeUpdated.data = records[0];
  //     subGridApi.redrawRows({
  //       rowNodes: [nodeToBeUpdated]
  //     });
  //   }
  // })

  getStatsByOrderId(null, po_code);
}

const openCreditSummary = (props, data, setCreditSummaryDrawerVisible, setDrawerExtras) => {
  const { getCreditSummary } = props;
  const { user } = data;

  getCreditSummary({
    userId: user.id
  });
  setDrawerExtras({
    ...data
  });
  setCreditSummaryDrawerVisible(true);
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
}

const handleViewPdf = (props, data, node, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference, setConvertingImageToBase64, distribution) => {
  const { is_skip_surcharge: isSkipSurcharge, pending_po_index_id } = data || {};
  const { getPendingPos } = props || {};
  const { distribution_logo, distribution_name, distribution_address, company_address } = distribution || {};

  let img64;
  getPendingPos(pending_po_index_id).then(({ payload }) => {
    if (payload) {
      const { pending_po_index } = payload || {};
      const pdfType = 'salesOrder';
      nodeToBeUpdated = node;
      data['pending_pos'] = pending_po_index;
      const pendingPoData = {
        ...data,
        // order_id: orderIdValue
      }
      const distributionData = {
        distribution_logo: img64,
        distribution_name,
        distribution_address,
        company_address
      }
      setConvertingImageToBase64(true);
      convertImgToBase64(distribution_logo, (base_url) => { img64 = base_url }).then(() => {
        distributionData.distribution_logo = img64;
        setConvertingImageToBase64(false);
        const { previewPDF, balanceDue } = getPreviewForPDF({
          pendingPoData,
          isPdfSimple: false,
          isSkipSurcharge: true,
          distributionData
        });
        setDrawerExtras({
          ...pendingPoData,
          balanceDue,
          pdfType
        });
        setNodeReference(node)
        setInvoicePDF(previewPDF);
        setIsPdfDrawerVisible(true);
      }).catch((error) => {
        setConvertingImageToBase64(false);
        if (error) {
          notification.error({
            message: "View Sales Confirmation PDF",
            description: 'Something went wrong !!',
            top: 65,
          });
          console.log({ error });
        }
        else {
          const { previewPDF, balanceDue } = getPreviewForPDF({
            pendingPoData,
            isPdfSimple: false,
            isSkipSurcharge: true,
            distributionData
          });
          setDrawerExtras({
            ...pendingPoData,
            balanceDue,
            pdfType
          });
          setNodeReference(node)
          setInvoicePDF(previewPDF);
          setIsPdfDrawerVisible(true);
        }
      })
    }
  }).catch((err) => {
    notification.error({
      message: "View Sales Confirmation PDF",
      description: 'Something went wrong !!',
      top: 65,
    });
    console.log({ err });
    setConvertingImageToBase64(false);
  });
}

const handleDeleteOrder = (data, props) => {
  const { po_name: poName, pending_po_index_id } = data;
  confirm({
    title: 'Are you sure you want to delete this PO ?',
    content: <p style={{ color: 'black' }}>PO#: <b>{poName || 'N/A'}</b></p>,
    okText: 'Yes',
    okType: 'danger',
    cancelText: 'No',
    onOk() {
      const { deletePurhcaseOrder, getRemainingReApprovedInvoices, getStatsByOrderId } = props;
      deletePurhcaseOrder(pending_po_index_id).then(({ payload }) => {
        getStatsByOrderId().then(() => {
          getRemainingReApprovedInvoices();
        })
      });
    }
  });
};

const handleViewSimplePdf = (data, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, invoice_urls, setConvertingImageToBase64, node, distribution) => {
  let disableApprovedButton = false;
  const pdfType = 'simple'
  const pendingPoData = {
    ...data,
    // order_id: orderIdValue
  }
  nodeToBeUpdated = node;

  const { distribution_logo, distribution_name, distribution_address, company_address } = distribution || {};
  let img64;
  setConvertingImageToBase64(true);
  const distributionData = {
    distribution_logo: img64,
    distribution_name,
    distribution_address,
    company_address
  }
  convertImgToBase64(distribution_logo, (base_url) => { img64 = base_url }).then(() => {
    distributionData.distribution_logo = img64;
    setConvertingImageToBase64(false);
    const { previewPDF, balanceDue } = getPreviewForPDF({
      pendingPoData,
      isPdfSimple: true,
      distributionData
    });

    disableApprovedButton = data.pending_pos.filter((invoiceItem) => {
      if (invoiceItem.warehouse_received_quantity_in_units > 0) {
        return invoiceItem;
      }
    }).length > 0 ? false : true;

    setDrawerExtras({
      ...data,
      pdfType,
      balanceDue,
      invoice_urls,
      disableApprovedButton
    });
    setInvoicePDF(previewPDF);
    setIsPdfDrawerVisible(true);
  }).catch((error) => {
    setConvertingImageToBase64(false);
    if (error) {
      notification.error({
        message: "View Invoice PDF",
        description: 'Something went wrong !!',
        top: 65,
      });
      console.log({ error });
    }
    else {
      const { previewPDF, balanceDue } = getPreviewForPDF({
        pendingPoData,
        isPdfSimple: true,
        distributionData
      });

      disableApprovedButton = data.pending_pos.filter((invoiceItem) => {
        if (invoiceItem.warehouse_received_quantity_in_units > 0) {
          return invoiceItem;
        }
      }).length > 0 ? false : true;

      setDrawerExtras({
        ...data,
        pdfType,
        balanceDue,
        invoice_urls,
        disableApprovedButton
      });
      setInvoicePDF(previewPDF);
      setIsPdfDrawerVisible(true);
    }
  });
}

const handleOrderExportAsXslx = (props, data) => {
  const { exportPoData } = props;
  const { order_id } = data;
  exportPoData(order_id, false).then(({ payload }) => {
    if (payload && payload.length) {
      exportAsXlsx({
        gridData: payload,
        columns: combinedOrderPoColumns,
        sheetName: 'Combined Orders',
        fileName: `OrderData_${Date.now()}`
      });
    }
  });
};

const addReconDataColumns = (combinedOrderPoColumns) => {
  const reconColumns = combinedOrderPoColumns.filter(({ field }) => field !== 'order_quantity');
  reconColumns.push({
    headerName: 'ASIN',
    field: 'asin',
    width: 110,
    exportRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Order Quantity',
    field: 'order_quantity',
    width: 100,
    exportRenderer: ({ value }) => ((value && (value > 0)) ? value : 'N/A')
  }, {
    headerName: 'Received Quantity',
    field: 'received_quantity',
    width: 110,
    exportRenderer: ({ value }) => ((value && (value > 0)) ? value : 'N/A')
  },
    {
      headerName: 'Amazon Shipped Quantity',
      field: 'shipped_to_amz_quantity',
      width: 145,
      exportRenderer: ({ value }) => ((value && (value > 0)) ? value : 'N/A')
    },
    {
      headerName: 'Amazon Received Quantity',
      field: 'amz_received_quantity',
      width: 145,
      exportRenderer: ({ value }) => ((value && (value > 0)) ? value : 'N/A')
    });
  return reconColumns;
};

const handleReconExportAsXslx = (props, data) => {
  const { exportPoData } = props;
  const { order_id } = data;
  exportPoData(order_id, true).then(({ payload }) => {
    if (payload && payload.length) {
      const columns = addReconDataColumns(combinedOrderPoColumns);
      exportAsXlsx({
        gridData: payload,
        columns,
        sheetName: 'Combined Orders',
        fileName: `ReconData_${Date.now()}`
      });
    }
  });
};

const closePendingPoDrawer = (props, setIsPendingPoDrawerOpen, setDrawerExtras, drawerExtras) => {
  const { setKeywordFilter, getStatsByOrderId } = props || {};
  const { drawerTitle } = drawerExtras || {}
  const po_id = nodeToBeUpdated?.data?.pending_po_index_id;

  setIsPendingPoDrawerOpen(false);
  // getStatsByOrderId(po_id, drawerTitle).then(({ payload }) => {
  //   const { records } = payload || {};
  //   if (records.length) {
  //     nodeToBeUpdated.data = records[0];
  //     subGridApi.redrawRows({
  //       rowNodes: [nodeToBeUpdated]
  //     });
  //   }
  //   setDrawerExtras({});
  // })

  getStatsByOrderId(null, drawerTitle).then(() => {
    setDrawerExtras({});
  })
};

const closePdfDrawer = (props, closeInvoicePdfDrawer, setInvoicePDF, setDrawerExtras, setNodeReference, getStatsByOrderId, drawerExtras) => {
  const { setKeywordFilter, revertDisAbledButton, getRemainingReApprovedInvoices } = props || {}
  const { po_name } = drawerExtras || {};
  const po_id = nodeToBeUpdated?.data?.pending_po_index_id;
  closeInvoicePdfDrawer(false);
  setInvoicePDF('');

  // getStatsByOrderId(po_id, po_name).then(({ payload }) => {
  //   getRemainingReApprovedInvoices();
  //   revertDisAbledButton();
  //   const { records } = payload || {}
  //   if (records.length) {
  //     nodeToBeUpdated.data = records[0];
  //     subGridApi.redrawRows({
  //       rowNodes: [nodeToBeUpdated]
  //     });
  //   }
  //   setDrawerExtras({});
  //   setNodeReference({});
  // });

  getStatsByOrderId(null, po_name).then(() => {
    getRemainingReApprovedInvoices();
    revertDisAbledButton();
    setDrawerExtras({});
    setNodeReference({});
  })
};

const saveAttachedPosWithOrderId = (setIsAttachPoModalOpen, props, poList) => {
  const { attachMultiplePo, getStatsByOrderId, getRemainingReApprovedInvoices } = props;
  attachMultiplePo(poList).then(() => {
    setIsAttachPoModalOpen(false);
    getStatsByOrderId();
    getRemainingReApprovedInvoices();
  }).catch(() => {
    setIsAttachPoModalOpen(false);
  });
};

const handleFileObjectToBuffer = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsArrayBuffer(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  })
}

const getFileBuffer = (props, file, orderId, params) => {
  let fileNameWithoutExtension = 'N/A';
  if (file && file.name) {
    [fileNameWithoutExtension] = file.name.split('.');
  }
  const fileName = `${fileNameWithoutExtension}_${orderId}_${Date.now()}.pdf`;
  const { UploadInvoice, saveVendorFile } = props;
  const { node } = params;
  handleFileObjectToBuffer(file).then((bufferFile) => {
    UploadInvoice(bufferFile, fileName, 'application/pdf').then(() => {
      saveVendorFile(orderId, fileName).then(({ payload }) => {
        if (payload) {
          const { file_url } = payload;
          node.data.invoice_file_url = file_url;
          gridApi.refreshCells({
            rowNodes: [node],
            force: true
          });
        }
      });
    });
  });
};

const uploadFile = (props, uploadedFile, orderId, params) => {
  const { file } = uploadedFile;
  getFileBuffer(props, file, orderId, params);
};

const uploadFileProps = {
  name: "file",
  accept: ".pdf",
  action: "https://www.mocky.io/v2/5cc8019d300000980a055e76",
  headers: {
    authorization: "authorization-text",
  }
};

const handleVendorInvoiceAmountChange = (params, props) => {
  const { updateVendorInvoiceAmountForOrder } = props;
  let { newValue, oldValue } = params;
  const { invoice_order } = params.data;
  const { id } = invoice_order;

  let isValueChanged = false;
  if (newValue) {
    newValue = parseInt(newValue, 10);
    oldValue = parseInt(oldValue, 10);

    if (newValue >= 0 && newValue !== oldValue) {
      params.data.vendor_invoiced_amount = newValue;
      isValueChanged = true;
      updateVendorInvoiceAmountForOrder({
        id,
        vendor_invoiced_amount: newValue
      });
    }
  }

  return isValueChanged;
}

const handleDownload = (uploadedFileUrl) => {
  window.open(uploadedFileUrl);
}

const saveSalesConfirmationEmailData = (payload, drawerExtras, setDrawerExtras, nodeReference) => {
  if (payload) {
    const { sales_confirmation_sent_at } = payload;
    const updatedData = {
      ...drawerExtras,
      sales_confirmation_sent_at
    };
    setDrawerExtras(updatedData);

    nodeReference.data.sales_confirmation_sent_at = sales_confirmation_sent_at;
    subGridApi.refreshCells();
  }
};

const savePaymentData = (charged, distroStripeId, creditAmount, drawerExtras, setDrawerExtras, nodeReference) => {
  const updatedData = {
    ...drawerExtras
  };
  const { user } = updatedData;
  user.distro_stripe_id = distroStripeId;
  user.credit_amount = creditAmount;
  setDrawerExtras({
    ...updatedData,
    charged
  });

  nodeReference.data.charged = charged;
  nodeReference.data.user.distro_stripe_id = distroStripeId;
  nodeReference.data.user.credit_amount = creditAmount;
  subGridApi.redrawRows({
    rowNodes: [nodeReference]
  });
};


const setReAprovedFilter = (val, setReAprovedFilterAction, getStatsByOrderId, setPageNumber) => {
  setReAprovedFilterAction(val);
  setPageNumber(1);
  getStatsByOrderId()
  // getCombinedOrders();
}

const selectUserFilter = (params, props) => {
  const { setPageNumber, getStatsByOrderId, applyFilter } = props || {}
  applyFilter(params, 'user');
  setPageNumber(1);
  getStatsByOrderId();
}

const selectInvoiceStatusFilter = (params, props) => {
  const { setPageNumber, getStatsByOrderId, applyFilter } = props || {}
  applyFilter(params, 'invoice_status');
  setPageNumber(1);
  getStatsByOrderId();
}

const handleExportCreditSummaryAsXlsx = (props) => {
  const { getCreditDataList } = props || {};
  getCreditDataList().then(({ payload: { credit_summary } = {} } = {}) => {
    if (!credit_summary || !credit_summary.length) return;

    exportCreditAmountSummaryAsXlsx(
      {
        po_gridData: credit_summary,
        po_columns: ['User Name', 'Credit Amount'],
        po_sheetName: 'User_Credits',
        fileName: `Distro_Credit_Summary_${Date.now()}`,
      });
  })
}

const Grid = (props) => {
  const {
    pagination,
    total_records,
    combinedOrders,
    asins,
    fetching,
    fetchingUniqueAsins,
    fetchingForAttachingPo,
    getCombinedOrders,
    updateDistroCost,
    addNewCard,
    sendEmailForSalesConfirmation,
    confirmPayment,
    getStatsByOrderId,
    updatePendingPoIndices,
    resetCards,
    setReAprovedFilterAction,
    payment_history,
    pendingPoStats,
    getRemainingReApprovedInvoices,
    re_approved_invoice_count,
    sendingEmailToClient,
    usersList,
    getUsersList,
    fetchingUsersList,
    setPageNumber,
    fetchingPaymentStatus,
    fetchingDistributionDetails,
    getDistributionDetails,
    fetchingDistroDataListForCreditAmount
  } = props || {};
  const [isAttachPoModalOpen, setIsAttachPoModalOpen] = useState(false);
  const [isCreditSummaryDrawerVisible, setCreditSummaryDrawerVisibility] = useState(false);
  const [isPendingPoDrawerOpen, setIsPendingPoDrawerOpen] = useState(false);
  const [isPdfDrawerVisible, setIsPdfDrawerVisible] = useState(false);
  const [invoicePdf, setInvoicePDF] = useState('');
  const [drawerExtras, setDrawerExtras] = useState({});
  const [nodeReference, setNodeReference] = useState({});
  const [mainGridNodeReference, setMainGridNodeReference] = useState({});
  const [veiwPendingPos, setveiwPendingPos] = useState(false);
  const [pending_pos_data, setPendingPOSData] = useState([]);
  const [pending_po_index_id, setPendingPoIndexId] = useState("");
  const [convertingImageToBase64, setConvertingImageToBase64] = useState(false);
  const [downloadApprovedInvoices, setDownloadApprovedInvoices] = useState(false);
  const [isPaymentStatusModalVisible, setIsPaymentStatusModalVisible] = useState(false);
  const [paymentStatusObj, setPaymentStatusObj] = useState({});

  const [user_id, selectedPoUserId] = useState('')

  const columnDefinitions = detailCellRendererParams(props, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference, setMainGridNodeReference, setCreditSummaryDrawerVisibility, setIsPendingPoDrawerOpen, setveiwPendingPos, setPendingPOSData, setPendingPoIndexId, setConvertingImageToBase64, setDownloadApprovedInvoices, setIsPaymentStatusModalVisible, setPaymentStatusObj)

  const invoiceStatus = ['PAID', 'UNPAID', 'REQUESTED', 'FAILED'];

  useEffect(() => {
    getRemainingReApprovedInvoices();
    getStatsByOrderId();
    getUsersList();
  }, []);
  return (
    <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title='Distro POs'
        extra={[
          <Tooltip>
            <Badge
              count={re_approved_invoice_count}
              showZero
              overflowCount={999999}
            >
              <Switch
                key="switch"
                checkedChildren="Invoices to Re-approve"
                unCheckedChildren="Invoices to Re-approve"
                onChange={(val) => setReAprovedFilter(val, setReAprovedFilterAction, getStatsByOrderId, setPageNumber)}
              />
            </Badge>
          </Tooltip>,
          // <Button
          //   type="primary"
          //   onClick={() => handleClickedForTesting(props, setInvoicePDF, setIsPdfDrawerVisible)}
          //   key="4"
          // >
          //   Upload Invoices to S3
          // </Button>,
          <Button
            onClick={() => {
              setIsAttachPoModalOpen(true);
            }}
            style={{ marginRight: 5 }}
            type='primary'
            key='1'>
            <Icon type='exclamation-circle' theme='filled' />
            Attach POs
          </Button>,
          <Select
            key='2'
            maxTagTextLength={10}
            showSearch
            getPopupContainer={trigger => trigger.parentNode}
            allowClear
            optionFilterProp='label'
            style={{ width: '200px', marginRight: '5px' }}
            placeholder='Search by Users'
            onChange={(params) => selectUserFilter(params, props)}
          >
            {
              usersList && usersList.map((s, index) => {
                return <Option key={s.id} value={s.id} label={`${s.full_name}${s.email}`}>
                  <div>
                    <div>
                      {s.full_name}
                    </div>
                    {s.email}
                  </div>
                </Option>
              })
            }
          </Select>,
          <Select
            key='5'
            maxTagTextLength={10}
            showSearch
            getPopupContainer={trigger => trigger.parentNode}
            allowClear
            optionFilterProp='label'
            style={{ width: '200px', marginRight: '5px' }}
            placeholder='Search by Invoice Status'
            onChange={(params) => selectInvoiceStatusFilter(params, props)}
          >
            {
              invoiceStatus?.map((status, index) => {
                return <Option key={status} value={status} label={status}>{status}</Option>
              })
            }
          </Select>,
          <Input
            key="3"
            onChange={(e) => {
              e.persist();
              onKeywordFilterChange(e, props);
            }}
            placeholder="Search "
            style={{ width: 150, marginRight: '5px' }}
            suffix={
              <Tooltip title="Po #">
                <Icon type="question-circle" />
              </Tooltip>
            }
          />,
          <Tooltip title='Export User Credit Summary as xlsx' placement='topRight'>
            <Button
              type='primary'
              onClick={() => handleExportCreditSummaryAsXlsx(props)}
              icon='export'
            />
          </Tooltip>
        ]}
      />
      <div style={{ height: 'calc(100% - 54px)' }}>
        <div id='mainDivForCombinedOrders' style={{ height: 'calc(100% - 28px)' }}>
          <Spin tip={downloadApprovedInvoices ? 'Downloading...' : 'Loading...'} spinning={fetching || convertingImageToBase64 || sendingEmailToClient || fetchingUsersList || downloadApprovedInvoices || fetchingPaymentStatus || fetchingDistributionDetails || fetchingDistroDataListForCreditAmount}>
            <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={subGridReady}
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={columnDefinitions}
                rowData={pendingPoStats}
                rowHeight={30}
                enableCellTextSelection={true}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                sideBar={sideBar}
                defaultColDef={defaultColDef}
              />
            </div>
          </Spin>
        </div>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '28px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                disabled={fetching || convertingImageToBase64 || sendingEmailToClient || fetchingUsersList || downloadApprovedInvoices || fetchingPaymentStatus || fetchingDistributionDetails || fetchingDistroDataListForCreditAmount}
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={(current, pageSize) => onPageSizeChange(current, pageSize, props)}
                showQuickJumper
                total={total_records}
                onChange={(pageNumber) => onPageChange(pageNumber, props)}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={() => refreshGrid(props)} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
      <div>
        <AttachPoModal
          fetchingForSaving={fetchingForAttachingPo}
          saveAttachedPosWithOrderId={(posList) => saveAttachedPosWithOrderId(setIsAttachPoModalOpen, props, posList)}
          isAttachPoModalOpen={isAttachPoModalOpen}
          closeModal={setIsAttachPoModalOpen}
        />
        <PendingPoDrawer
          getStatsByOrderId={getStatsByOrderId}
          // mainGridApi={gridApi}
          mainGridApi={subGridApi}
          mainGridNodeReference={mainGridNodeReference}
          drawerExtras={drawerExtras}
          updateDistroCost={updateDistroCost}
          pendingPoIndices={asins}
          fetchingPendingPoIndices={fetchingUniqueAsins}
          isPendingPoDrawerOpen={isPendingPoDrawerOpen}
          closeDrawer={() => closePendingPoDrawer(props, setIsPendingPoDrawerOpen, setDrawerExtras, drawerExtras)}
          {...props}
        />
        <CreditSummayDrawer
          drawerExtras={drawerExtras}
          closeDrawer={setCreditSummaryDrawerVisibility}
          isCreditSummaryDrawerVisible={isCreditSummaryDrawerVisible}
          {...props}
        />
        <PendingPosDrawer
          visible={veiwPendingPos}
          // closePendingPosDrawer={() => setveiwPendingPos(false)}
          // const { getStatsByOrderId } = props;
          closePendingPosDrawer={() => closePendingPOsDrawer(props, setveiwPendingPos, pending_pos_data, getStatsByOrderId)}
          pendingPOS={pending_pos_data}
          {...props}
        />
        <InvoicePdfDrawer
          sendEmailForSalesConfirmation={(pendingPoIndexId, invoicePdf, emailAttachmentName) => sendEmailForSalesConfirmation(pendingPoIndexId, invoicePdf, emailAttachmentName).then(({ payload }) => {
            saveSalesConfirmationEmailData(payload, drawerExtras, setDrawerExtras, nodeReference);
          })}
          savePaymentDataForCreditMemo={(creditAmount, isCreditAdded) => savePaymentDataForCreditMemo(creditAmount, isCreditAdded, drawerExtras, setDrawerExtras, nodeReference)}
          savePaymentData={(distroStripeId, charged, creditAmount) => savePaymentData(charged, distroStripeId, creditAmount, drawerExtras, setDrawerExtras, nodeReference)}
          skipCreditSubCharge={(isChecked, pendingPoIndexId) => {
            getDistributionDetails({ pending_po_index_id: pendingPoIndexId }).then(({ payload } = {}) => {
              const { distribution } = payload || {};
              skipCreditSubCharge(isChecked, pendingPoIndexId, nodeReference, drawerExtras, setDrawerExtras, setInvoicePDF, updatePendingPoIndices, setConvertingImageToBase64, distribution);
            });
          }}
          subGridApi={subGridApi}
          gridApi={gridApi}
          nodeReference={nodeReference}
          mainGridNodeReference={mainGridNodeReference}
          confirmPaymentForSalesConfirmationInvoice={confirmPayment}
          drawerExtras={drawerExtras}
          setDrawerExtras={setDrawerExtras}
          invoicePdf={invoicePdf}
          closeDrawer={() => {
            closePdfDrawer(props, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference, getStatsByOrderId, drawerExtras);
            resetCards();
          }}
          isPdfDrawerVisible={isPdfDrawerVisible}
          addNewCard={addNewCard}
          invoicePdf={invoicePdf}
          {...props}
          setConvertingImageToBase64={setConvertingImageToBase64}
        />

        <PaymentStatusModal
          viewModal={isPaymentStatusModalVisible}
          closeModal={() => setIsPaymentStatusModalVisible(false)}
          paymentStatusInfo={paymentStatusObj}
        />
      </div>
    </div>
  );
};

export default Grid;
