import React, { useEffect, useState } from 'react';
import { round, isEmpty, extend } from 'lodash';
import downloadCsv from 'download-csv';
import { Spin, Pagination, PageHeader, Input, Row, Col, Button, Tooltip, Icon, notification, Tag, Modal, Upload, Select, Switch } from 'antd';
import FileSaver from 'file-saver'
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';
import { formatDefaultCurrency } from '../../../../utils/format';

import combinedOrderPoColumns from '../../../constants/combinedOrderPos';

import { exportAsXlsx } from '../../../actions/utils/export';
import { getPreviewForPDF, getPreviewForCreditMemoPDF, updatePdfPreview } from '../../../../utils/invoices/poInvoice';

import AttachPoModal from './AttachPoModal.jsx';
import PendingPoDrawer from './PendingPoDrawer.jsx';
import InvoicePdfDrawer from './InvoicePdfDrawer.jsx';
import CreditSummayDrawer from './CreditSummayDrawer.jsx';
import PaymentHistoryDrawer from './PaymentHistroyDrawer';

const { confirm } = Modal;
const { Option } = Select;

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

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const refreshGrid = (props) => {
  const { getCombinedOrders } = props;
  getCombinedOrders();
}

const onPageSizeChange = (current, pageSize, props) => {
  const { setPageNumber, setPageSize, getCombinedOrders } = props;
  setPageNumber(1);
  setPageSize(pageSize);
  getCombinedOrders();
}

const onPageChange = (pageNumber, props) => {
  const { getCombinedOrders, setPageNumber } = props;
  setPageNumber(pageNumber);
  getCombinedOrders();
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
  const { setKeywordFilter, setPageNumber, getCombinedOrders } = props;
  const keyword = event.target.value;
  setKeywordFilter(keyword);
  setPageNumber(1);
  getCombinedOrders();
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

const openPaymentHistory = (props, data, setOpenPaymentHistoryDrawer, getPaymentHistoryDetails, pending_po_index_id, setPaymentHistory, payment_history) => {
  setOpenPaymentHistoryDrawer(true);
  getPaymentHistoryDetails(pending_po_index_id).then(() => {
    setPaymentHistory(payment_history);
  })
}

const detailCellRendererParams = (props, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference, setMainGridNodeReference, setCreditSummaryDrawerVisible, setOpenPaymentHistoryDrawer, getPaymentHistoryDetails, setPaymentHistory, payment_history) => {
  return {
    detailGridOptions: {
      defaultColDef: {
        resizable: true,
        sortable: false
      },
      onGridReady: subGridReady,
      columnDefs: [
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
          field: 'user.full_name',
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
          field: 'charged',
          width: 125,
          exportRenderer: ({ value }) => value ? 'PAID' : 'UNPAID',
          cellRendererFramework: ({ value }) => {
            return (
              <div>
                <Tag color={value ? '#2BBE0A' : '#FF2E2E'}>{value ? 'PAID' : 'UNPAID'}</Tag>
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
        {
          headerName: 'Credit Memo Issued',
          field: 'is_credit_added',
          width: 160,
          exportRenderer: ({ value }) => value ? 'TRUE' : 'FALSE',
          cellRendererFramework: ({ value }) => {
            return (
              <div>
                <Tag color={value ? '#2BBE0A' : '#FF2E2E'}>{value ? 'TRUE' : 'FALSE'}</Tag>
              </div>
            );
          }
        },
        {
          headerName: 'Vendor Order Cost',
          field: 'order_cost',
          width: 150,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Vendor Order Quantity',
          field: 'order_quantity',
          width: 175,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        },
        {
          headerName: 'Stripe Fees',
          field: 'order_cost',
          width: 130,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value: value * 3.5 * 0.01 }) : 'N/A'
        },
        {
          headerName: 'Vendor Invoice Cost',
          field: 'invoiced_cost',
          width: 160,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Vendor Invoice Quantity',
          field: 'invoiced_quantity',
          width: 190,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        },
        {
          headerName: 'Warehouse Pending Cost',
          field: 'warehouse_pending_cost_in_units',
          width: 190,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Warehouse Pending Quantity',
          field: 'warehouse_pending_quantity_in_units',
          width: 220,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        },
        {
          headerName: 'Warehouse Received Cost',
          field: 'warehouse_received_cost_in_units',
          width: 200,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Warehouse Received Quantity',
          field: 'warehouse_received_quantity_in_units',
          width: 220,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        },
        {
          headerName: 'Warehouse Shipped Cost',
          field: 'shipped_to_amz_cost_in_units',
          width: 190,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Warehouse Shipped Quantity',
          field: 'shipped_to_amz_in_units',
          width: 220,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        },
        {
          headerName: 'Amazon Received Cost',
          field: 'amz_received_cost_in_units',
          width: 190,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Amazon Received Quantity',
          field: 'amz_received_quantity_in_units',
          width: 200,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        },
        {
          headerName: 'Actions',
          field: 'actions',
          pinned: 'right',
          width: 220,
          cellRendererFramework: (params) => {
            const { data, node } = params;
            const { charged, invoice_approved_at, user, po_name, invoice_urls, pending_po_index_id } = data;
            const { id } = user;
            const { getApprovedData, fetchingApprovedInvoices } = props;
            let pdfData = data;
            return (
              <div style={{ textAlign: 'center' }}>
                {
                  !isEmpty(data) &&
                  <div>
                    <Tooltip title='View Credit Summary'>
                      <Button onClick={() => openCreditSummary(props, data, setCreditSummaryDrawerVisible, setDrawerExtras)} style={{ marginRight: 5 }} size='small' icon='unordered-list' />
                    </Tooltip>
                    <Tooltip title='Sales Confirmation'>
                      <Button onClick={() => handleViewPdf(data, node, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference)} size='small'>
                        <Icon theme='filled' style={{ color: '#FF3232' }} type='file-pdf' />
                      </Button>
                    </Tooltip>
                    <Tooltip title={invoice_approved_at === null ? 'Invoice' : 'Continuous Invoice'}>
                      <Button
                        loading={fetchingApprovedInvoices}
                        style={{ marginLeft: 5 }}
                        onClick={() => {
                          if (invoice_approved_at !== null) {
                            getApprovedData(po_name, id).then(({ payload }) => {
                              const { items } = payload;
                              // pdfData = { items };
                              pdfData.pending_pos = items;
                              setNodeReference(node);
                              handleViewSimplePdf(pdfData, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, invoice_urls);
                            })
                          } else {
                            setNodeReference(node);
                            handleViewSimplePdf(pdfData, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, invoice_urls);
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
                    <Tooltip title="Download Approved Invoices">
                      <Button size="small" icon="download" onClick={() => handleClicked(invoice_urls)} />
                    </Tooltip>
                    <Tooltip title="View Payment History">
                      <Button size="small" icon="unordered-list" onClick={() => openPaymentHistory(props, data, setOpenPaymentHistoryDrawer, getPaymentHistoryDetails, pending_po_index_id, setPaymentHistory, payment_history)} />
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
    },
    getDetailRowData: (params) => {
      setMainGridNodeReference(params);
      parentGridNodeReference = params;

      const { data } = params;
      const { order_id: orderId } = data;
      const { getStatsByOrderId } = props;

      orderIdValue = orderId;
      getStatsByOrderId(orderId, false).then(({ payload }) => {
        const { records, success, message } = payload;
        if (!success && message) {
          notification.error({
            description: message,
            duration: 5,
            top: 65
          });
          params.successCallback([]);
        } else {
          params.successCallback(records);
        }
      }).catch(() => {
        params.successCallback([]);
      });
    }
  };

};


const handleClicked = (invoice_urls) => {

  const promises = invoice_urls && invoice_urls.map((url) => {
    return axios({
      method: 'GET',
      url,
      responseType: 'blob',
      headers: {
        'Content-Type': 'application/pdf',
        'Access-Control-Allow-Origin': '*'
      }
    }).catch(() => null)
  })
  axios.all(promises).then((reponses) => {
    reponses.forEach((res, index) => {

      const { data } = res || {};
      if (data) {
        const blob = new Blob([data], { type: 'arraybuffer' });
        FileSaver.saveAs(blob, `invoice_${index}.pdf`);
      }
    });
  })
}


// const handleViewCreditMemoPdf = (data, node, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference) => {
//   const pdfType = 'credit'
//   const pendingPoData = {
//     ...data,
//     order_id: orderIdValue
//   }
//   const { previewPDF, balanceDue } = getPreviewForCreditMemoPDF({
//     pendingPoData
//   });
//   setDrawerExtras({
//     ...data,
//     balanceDue,
//     pdfType
//   });
//   setNodeReference(node)
//   setInvoicePDF(previewPDF);
//   setIsPdfDrawerVisible(true);
// };

const skipCreditSubCharge = (isSubChargeSkipped, pendingPoIndexId, nodeReference, drawerExtras, setDrawerExtras, setInvoicePDF, updatePendingPoIndices) => {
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
      const { previewPDF, balanceDue } = updatePdfPreview({
        pendingPoData,
        isPdfSimple: false,
        isSubChargeSkipped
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
  });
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

const handleViewPdf = (data, node, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference) => {
  const { is_skip_surcharge: isSkipSurcharge } = data;
  const pdfType = 'salesOrder'
  const pendingPoData = {
    ...data,
    order_id: orderIdValue
  }
  const { previewPDF, balanceDue } = getPreviewForPDF({
    pendingPoData,
    isPdfSimple: false,
    isSkipSurcharge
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

const handleDeleteOrder = (data, props) => {
  const { po_name: poName, pending_po_index_id } = data;
  confirm({
    title: 'Are you sure you want to delete this PO ?',
    content: <p style={{ color: 'black' }}>PO#: <b>{poName || 'N/A'}</b></p>,
    okText: 'Yes',
    okType: 'danger',
    cancelText: 'No',
    onOk() {
      const { deletePurhcaseOrder, getCombinedOrders } = props;
      deletePurhcaseOrder(pending_po_index_id).then(({ payload }) => {
        const { updatedPendingPoStats, orderData } = payload;
        parentGridNodeReference.successCallback(updatedPendingPoStats);

        if (isEmpty(orderData)) {
          getCombinedOrders();
        } else {
          const { node } = parentGridNodeReference;
          extend(node.data, {
            ...orderData
          });
          gridApi.refreshCells();
        }
      });
    }
  });
};

const handleViewSimplePdf = (data, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, invoice_urls) => {
  const pdfType = 'simple'
  const pendingPoData = {
    ...data,
    order_id: orderIdValue
  }
  const { previewPDF, balanceDue } = getPreviewForPDF({
    pendingPoData,
    isPdfSimple: true,
  });
  setDrawerExtras({
    ...data,
    pdfType,
    balanceDue,
    invoice_urls
  });
  setInvoicePDF(previewPDF);
  setIsPdfDrawerVisible(true);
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

const closePendingPoDrawer = (props, setIsPendingPoDrawerOpen, setDrawerExtras) => {
  const { resetPendingPoAsins } = props;

  resetPendingPoAsins();
  setIsPendingPoDrawerOpen(false);
  setDrawerExtras({});
};

const closePdfDrawer = (closeInvoicePdfDrawer, setInvoicePDF, setDrawerExtras, setNodeReference) => {
  closeInvoicePdfDrawer(false);
  setInvoicePDF('');
  setDrawerExtras({});
  setNodeReference({});
};

const saveAttachedPosWithOrderId = (setIsAttachPoModalOpen, props, orderId, poList) => {
  const { attachMultiplePo, getCombinedOrders } = props;
  attachMultiplePo(poList, orderId).then(() => {
    setIsAttachPoModalOpen(false);
    getCombinedOrders();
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

const getColumnDefinitions = (props, setIsPendingPoDrawerOpen, setDrawerExtras) => {
  return [
    {
      headerName: 'OrderID',
      field: 'order_id',
      width: 130,
      cellRenderer: 'agGroupCellRenderer'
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
        },
        {
          headerName: 'Vendor Invoiced',
          field: 'invoice_order.vendor_invoiced_amount',
          width: 140,
          editable: true,
          cellRendererFramework: (params) => {
            let { value } = params;

            if (value || value == 0) {
              value = formatDefaultCurrency({ value });
            } else {
              value = 'N/A';
            }

            return (
              <div>
                {value}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          },
          valueSetter: (params) => handleVendorInvoiceAmountChange(params, props)
        }
      ]
    },
    {
      headerName: 'Charged Amount',
      field: 'charged_amount',
      width: 150,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Vendor',
      children: [
        {
          headerName: 'On Order',
          children: [
            {
              headerName: 'Cost',
              field: 'order_cost',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'order_quantity',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        },
        {
          headerName: 'On Invoice',
          children: [
            {
              headerName: 'Cost',
              field: 'invoiced_cost',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'invoiced_quantity',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        }
      ]
    },
    {
      headerName: 'Warehouse',
      children: [
        {
          headerName: 'Pending',
          children: [
            {
              headerName: 'Cost',
              field: 'warehouse_pending_cost_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'warehouse_pending_quantity_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        },
        {
          headerName: 'Received',
          children: [
            {
              headerName: 'Cost',
              field: 'warehouse_received_cost_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'warehouse_received_quantity_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        },
        {
          headerName: 'Shipped',
          children: [
            {
              headerName: 'Cost',
              field: 'shipped_to_amz_cost_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'shipped_to_amz_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        }
      ]
    },
    {
      headerName: 'Amazon Received',
      children: [
        {
          headerName: 'Cost',
          field: 'amz_received_cost_in_units',
          width: 100,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'amz_received_quantity_in_units',
          width: 100,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        }
      ].reverse()
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 190,
      cellRendererFramework: (params) => {
        const { data } = params;
        const { order_id: orderId, invoice_file_url } = data;
        const isDownloadButtonDisabled = invoice_file_url ? false : true;
        const isUploadButtonDisabled = invoice_file_url ? true : false
        const uploadInvoicePDF = () => {
          return (
            <Upload
              disabled={isUploadButtonDisabled}
              style={{ marginLeft: 5 }}
              onChange={(file) => uploadFile(props, file, orderId, params)}
              beforeUpload={() => {
                return false;
              }}
              {...uploadFileProps}
            >
              <Tooltip placement='left' title={isUploadButtonDisabled ? 'Invoice already uploaded' : 'Upload Vendor Invoice'}>
                <Button
                  disabled={isUploadButtonDisabled}
                  size="small"
                >
                  <Icon type="upload" />
                </Button>
              </Tooltip>
            </Upload>
          );
        };
        return (
          <div style={{ textAlign: 'center' }}>
            <Tooltip title='Export Order Xlsx'>
              <Button
                size='small'
                onClick={() => handleOrderExportAsXslx(props, data)}>
                <Icon theme="filled" style={{ color: '#08C408' }} type='file-excel' />
              </Button>
            </Tooltip>
            <Tooltip title='Export Recon Xlsx'>
              <Button
                style={{ marginLeft: 5 }}
                size='small'
                onClick={() => handleReconExportAsXslx(props, data)}>
                <Icon theme="filled" style={{ color: '#08C408' }} type='file-excel' />
              </Button>
            </Tooltip>
            <Tooltip title='Edit Distro Cost'>
              <Button
                size='small'
                style={{ marginLeft: 5 }}
                onClick={() => {
                  const { getUniqueAsinsWithDistroCosts } = props;
                  if (orderId) {
                    setIsPendingPoDrawerOpen(true);
                    getUniqueAsinsWithDistroCosts(orderId);
                    setDrawerExtras({
                      drawerTitle: orderId || 'N/A'
                    });
                  } else {
                    notification.error({
                      message: 'Edit Distro Cost',
                      description: `OrderId ${<b>{orderId || 'N/A'}</b>} is invalid`,
                      duration: 5,
                      top: 65
                    });
                  }
                }}>
                <Icon style={{ color: 'black' }} type='edit' />
              </Button>
            </Tooltip>
            <Tooltip placement='left' title={isDownloadButtonDisabled ? 'Upload Invoice first to download' : 'Download Vendor Invoice'}>
              <Button disabled={isDownloadButtonDisabled} onClick={() => handleDownload(invoice_file_url)} style={{ marginLeft: 5 }} size='small' icon='download' />
            </Tooltip>
            {uploadInvoicePDF()}
          </div>
        );
      }
    }
  ];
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


const setReAprovedFilter = (val, setReAprovedFilterAction, getCombinedOrders) => {
  setReAprovedFilterAction(val);
  getCombinedOrders();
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
    getPaymentHistoryDetails,
    payment_history
  } = props;
  const [isAttachPoModalOpen, setIsAttachPoModalOpen] = useState(false);
  const [isCreditSummaryDrawerVisible, setCreditSummaryDrawerVisibility] = useState(false);
  const [isPendingPoDrawerOpen, setIsPendingPoDrawerOpen] = useState(false);
  const [isPdfDrawerVisible, setIsPdfDrawerVisible] = useState(false);
  const [invoicePdf, setInvoicePDF] = useState('');
  const [drawerExtras, setDrawerExtras] = useState({});
  const [nodeReference, setNodeReference] = useState({});
  const [mainGridNodeReference, setMainGridNodeReference] = useState({});

  const [openPaymentHistoryDrawer, setOpenPaymentHistoryDrawer] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);

  const columnDefinitions = getColumnDefinitions(props, setIsPendingPoDrawerOpen, setDrawerExtras);
  useEffect(() => {
    getCombinedOrders();
  }, []);
  return (
    <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title='Combined Orders'
        extra={[
          <Switch key="switch" checkedChildren="Re-Aproved Invoices" unCheckedChildren="Re-Aproved Invoices" onChange={(val) => setReAprovedFilter(val, setReAprovedFilterAction, getCombinedOrders)} />,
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
          <Input
            key="3"
            onChange={(e) => {
              e.persist();
              onKeywordFilterChange(e, props);
            }}
            placeholder="Search "
            style={{ width: 150 }}
            suffix={
              <Tooltip title="OrderID/PoName/Po #">
                <Icon type="question-circle" />
              </Tooltip>
            }
          />,

        ]}
      />
      <div style={{ height: 'calc(100% - 54px)' }}>
        <div id='mainDivForCombinedOrders' style={{ height: 'calc(100% - 28px)' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                masterDetail
                detailCellRendererParams={() => detailCellRendererParams(props, setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference, setMainGridNodeReference, setCreditSummaryDrawerVisibility, setOpenPaymentHistoryDrawer, getPaymentHistoryDetails, setPaymentHistory, payment_history)}
                icons={{
                  groupExpanded: '<i class="fa fa-minus-circle"/>',
                  groupContracted: '<i class="fa fa-plus-circle"/>'
                }}
                onRowGroupOpened={(params) => {
                  if (params.node.expanded) {
                    gridApi.forEachNode((rowNode) => {
                      if (rowNode.data.order_id !== params.data.order_id && rowNode.expanded) {
                        rowNode.setExpanded(false);
                      }
                    });
                  }
                }}
                onGridReady={gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={columnDefinitions}
                rowData={combinedOrders}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ order_id }) => order_id}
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
                disabled={fetching}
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
          saveAttachedPosWithOrderId={(orderId, posList) => saveAttachedPosWithOrderId(setIsAttachPoModalOpen, props, orderId, posList)}
          isAttachPoModalOpen={isAttachPoModalOpen}
          closeModal={setIsAttachPoModalOpen}
        />
        <PendingPoDrawer
          getStatsByOrderId={getStatsByOrderId}
          mainGridApi={gridApi}
          mainGridNodeReference={mainGridNodeReference}
          drawerExtras={drawerExtras}
          updateDistroCost={updateDistroCost}
          pendingPoIndices={asins}
          fetchingPendingPoIndices={fetchingUniqueAsins}
          isPendingPoDrawerOpen={isPendingPoDrawerOpen}
          closeDrawer={() => closePendingPoDrawer(props, setIsPendingPoDrawerOpen, setDrawerExtras)}
        />
        <CreditSummayDrawer
          drawerExtras={drawerExtras}
          closeDrawer={setCreditSummaryDrawerVisibility}
          isCreditSummaryDrawerVisible={isCreditSummaryDrawerVisible}
          {...props}
        />
        <PaymentHistoryDrawer
          visible={openPaymentHistoryDrawer}
          closeDrawer={setOpenPaymentHistoryDrawer}
          paymentHistoryData={paymentHistory}
          {...props}
        />
        <InvoicePdfDrawer
          sendEmailForSalesConfirmation={(pendingPoIndexId, invoicePdf, emailAttachmentName) => sendEmailForSalesConfirmation(pendingPoIndexId, invoicePdf, emailAttachmentName).then(({ payload }) => {
            saveSalesConfirmationEmailData(payload, drawerExtras, setDrawerExtras, nodeReference);
          })}
          savePaymentDataForCreditMemo={(creditAmount, isCreditAdded) => savePaymentDataForCreditMemo(creditAmount, isCreditAdded, drawerExtras, setDrawerExtras, nodeReference)}
          savePaymentData={(distroStripeId, charged, creditAmount) => savePaymentData(charged, distroStripeId, creditAmount, drawerExtras, setDrawerExtras, nodeReference)}
          skipCreditSubCharge={(isChecked, pendingPoIndexId) => skipCreditSubCharge(isChecked, pendingPoIndexId, nodeReference, drawerExtras, setDrawerExtras, setInvoicePDF, updatePendingPoIndices)}
          subGridApi={subGridApi}
          gridApi={gridApi}
          nodeReference={nodeReference}
          mainGridNodeReference={mainGridNodeReference}
          confirmPaymentForSalesConfirmationInvoice={confirmPayment}
          drawerExtras={drawerExtras}
          setDrawerExtras={setDrawerExtras}
          invoicePdf={invoicePdf}
          closeDrawer={() => {
            closePdfDrawer(setIsPdfDrawerVisible, setInvoicePDF, setDrawerExtras, setNodeReference);
            resetCards();
          }}
          isPdfDrawerVisible={isPdfDrawerVisible}
          addNewCard={addNewCard}
          invoicePdf={invoicePdf}
          {...props}
        />
      </div>
    </div>
  );
};

export default Grid;
