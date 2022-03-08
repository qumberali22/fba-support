import PropTypes, { node } from 'prop-types';
import React from 'react';
import _, { indexOf, round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Tag, Popconfirm, Switch, Upload, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { downloadPurchaseOrderPDF } from '../../actions/utils/generatePDF';
import pendingPoStatus from '../../constants/poStatuses';
import { exportAsXlsx } from '../../actions/utils/export';
import { formatDefaultCurrency } from '../../../utils/format'

import Stats from './pendingPoIndices/Stats.jsx';
import SuperSelect from '../customComponents/SuperSelect.jsx';
import OrdersProgressDrawer from './OrdersProgress.jsx';
import FileSaver from 'file-saver';
import axios from 'axios';

const { Option } = Select;
const { Group } = Input;
const ButtonGroup = Button.Group;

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

class Grid extends React.Component {
  componentDidMount() {
    const { getPendingPoIndices, getVendors, getUsers, getStatsForPendingPoIndices, currentUser } = this.props;

    getPendingPoIndices();
    getVendors();
    if (currentUser && currentUser.is_admin) {
      getUsers();
    }
    getStatsForPendingPoIndices();
  }
  state = {
    fileList: [],
    selectedRows: [],
    openOrdersDrawer: false,
    isLoadingOrdersSummary: false,
    isApprovedInvoiceDownloading: false
  };

  formatAmount = (amount) => {
    let value = "N/A";
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  };

  formatPercent = (amount) => {
    let value = "N/A";
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  };
  uploadFileProps = {
    name: "file",
    accept: ".pdf",
    action: "https://www.mocky.io/v2/5cc8019d300000980a055e76",
    headers: {
      authorization: "authorization-text",
    },
  };
  getBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };
  getImageAsBase64 = (file, id, params) => {
    const { uploadVendorInvoiceFile } = this.props;
    const { node } = params;
    this.getBase64(file).then((base64Pdf) => {
      uploadVendorInvoiceFile(base64Pdf, id, file.name).then(({ payload }) => {
        if (payload) {
          const { pending_po_index } = payload;
          node.data = pending_po_index;
          this.gridApi.redrawRows({
            rowNodes: [node],
          });
        }
      });
    });
  };

  convertBase64toBuffer = (file) => {
    const lts = file.split(',')[1];
    const buffer = Buffer.from(lts, 'base64')
    return buffer;
  }

  uploadFile = (uploadedFile, id, params) => {
    const { node } = params;
    const { data } = node || data || {};
    const { vendor, cpo_invoice_urls } = data || {};
    const { user } = vendor || {};
    const { getPreSignedUrl, saveUrlInDatabase, uploadVendorInvoiceToS3 } = this.props || {};

    const { fileList, file } = uploadedFile;
    const { name } = file;
    const name_without_pdf = name?.split('.pdf');

    const file_name = `${name_without_pdf[0]}_${cpo_invoice_urls.length + 1}_${user?.id}`;

    Promise.all([
      getPreSignedUrl(file_name),
      this.getBase64(file)
    ]).then(([url, buffer]) => {

      const bufferToUploadonS3 = this.convertBase64toBuffer(buffer)
      const { preSignedUrl } = url || {};

      if (preSignedUrl) {
        uploadVendorInvoiceToS3({ url: preSignedUrl, buffer: bufferToUploadonS3 }).then((status) => {
          if (status) {
            saveUrlInDatabase(preSignedUrl, id).then((response) => {
              const { pending_po_index } = response || {};
              if (pending_po_index) {
                node.data = pending_po_index;
                this.gridApi.redrawRows({
                  rowNodes: [node],
                });
              }
            })
          }
        })
      }
    })
  };

  pendingPoUpdate = (params) => {
    const { updatePendingPoIndices } = this.props;
    let { newValue, oldValue, colDef, node } = params;
    let { field } = colDef;
    const { id } = params.data;
    if (newValue == 'N/A') {
      newValue = '';
    }
    const pending_po_index = {};
    pending_po_index[field] = newValue;
    let isValueChanged = false;
    if (newValue || newValue == '') {
      if (
        field == "po_name" ||
        field == "order_id" ||
        field == "tracking_number" ||
        field == "invoice_number" ||
        field == "pending_status"
      ) {
        newValue = newValue;
        oldValue = oldValue;
        params.data[field] = newValue;
        isValueChanged = true;
        updatePendingPoIndices({
          id,
          updateObj: pending_po_index,
        }).then(({ payload }) => {
          if (payload) {
            node.data = payload.pending_po_index;
            this.gridApi.redrawRows({
              rowNodes: [node]
            });
          }
        });
      }
      else {
        newValue = parseInt(newValue, 10);
        oldValue = parseInt(oldValue, 10);

        if (newValue >= 0 && newValue !== oldValue) {
          params.data[field] = newValue;
          isValueChanged = true;
          updatePendingPoIndices({
            id,
            updateObj: pending_po_index,
          }).then(({ payload }) => {
            if (payload) {
              node.data = payload.pending_po_index;
              this.gridApi.redrawRows({
                rowNodes: [node]
              });
            }
          });
        }
      }
    }

    return isValueChanged;
  };


  setCreditCharge = (params) => {
    const { updatePendingPoIndices } = this.props;
    let { newValue, oldValue, colDef, node } = params;
    let { field } = colDef;
    const { id } = params.data;

    let isValueChanged = false;

    let pending_po_index = {};

    if (newValue && newValue !== oldValue) {
      if (newValue && !isNaN(newValue) && !isEmpty(newValue) && !(newValue.trim() === "")) {
        pending_po_index[field] = newValue;
        updatePendingPoIndices({
          id,
          updateObj: pending_po_index,
        }).then(({ payload }) => {
          if (payload) {
            isValueChanged = true
            node.data = payload.pending_po_index;
            this.gridApi.redrawRows({
              rowNodes: [node]
            });
          } else {
            isValueChanged = false
          }
        })
      }
    }

    return isValueChanged
  }

  expectedDeleiveryDate = (updatedDate, pending_po_indeces_id) => {
    const { updateExpectedDate, getPendingPoIndices } = this.props || {}
    const date = moment(updatedDate).format('YYYY-MM-DD')
    updateExpectedDate(date, pending_po_indeces_id).then(() => {
      getPendingPoIndices();
    })
  }

  onShipToAddressChange = (id, company_address_id, node) => {
    const { updatePendingPoIndices } = this.props;

    if (company_address_id) {
      updatePendingPoIndices({
        id,
        updateObj: { company_address_id }
      }).then(({ payload }) => {
        if (payload) {
          notification.success({
            message: "Address",
            description: 'Ship To Address updated successfully.',
            top: 65,
          })
          node.data = payload.pending_po_index;
          this.gridApi.redrawRows({
            rowNodes: [node]
          });
        }
      });
    }
  }

  handleDeletePoIndices = (data) => {
    const { deletePendingPoIndices, getPendingPoIndices } = this.props;
    const { id } = data;
    deletePendingPoIndices(id).then(() => getPendingPoIndices());
  };
  handleDownloadPurchaseOrderPDF = (purchaseOrder) => {
    const { getBase64Image } = this.props;

    const {
      pending_pos,
      po_name,
      vendor,
      ship_from,
      ship_to,
      company,
      customer_code,
      po_code,
    } = purchaseOrder;
    const { name } = vendor || {};
    const { name: companyName, logo } = company || {};
    const { url: logoUrl } = logo || {};
    let base64Image = null;

    const sendToDownloadPOPDF = () => {
      const orderInformation = {
        name: po_name,
        customer_code,
        po_code,
        vendor: name,
        date: moment().format("LL"),
        shipFrom: ship_from,
        shipTo: ship_to,
        companyName: companyName || "N/A",
        imageUrl: base64Image,
      };

      downloadPurchaseOrderPDF({
        orderInformation,
        orderLineItems: pending_pos,
      });
    };

    if (pending_pos && pending_pos.length) {
      if (logoUrl) {
        getBase64Image()
          .then(({ payload }) => {
            ({ base64Image } = payload);

            sendToDownloadPOPDF();
          })
          .catch((error) => {
            notification.error({
              message: "DOWNLOAD PURCHASE ORDER PDF",
              description: error.message,
              top: 65,
            });
          });
      } else {
        sendToDownloadPOPDF();
      }
    } else {
      notification.warning({
        message: "DOWNLOAD PURCHASE ORDER PDF",
        description: "There are no pending pos for this order",
        top: 65,
      });
    }
  };

  handleExportForExpiryDates = (pendingPoIndexId) => {
    const { exportPOForExpiryDates } = this.props;
    exportPOForExpiryDates(pendingPoIndexId).then(({ payload: filePath }) => {
      if (filePath) {
        window.open(filePath, '_self');
      }
    });
  };

  handleDownloadVendorInvoice = (invoice_file) => {
    if (invoice_file && invoice_file.url) {
      const anchor = document.createElement('a');
      anchor.href = invoice_file.url;
      const file_name = invoice_file.url.split('/').pop();
      anchor.setAttribute('download', file_name);
      anchor.click();
    }
  }
  statusHandle = (id, value, node) => {
    const { updatePendingPoIndices } = this.props;
    if (value) {
      updatePendingPoIndices({ id, updateObj: { pending_status: value !== 'N/A'? value: '' } }).then(({ payload }) => {
        if (payload) {
          notification.success({
            message: 'Status',
            description: 'PO Status updated successfully.',
            top: 65,
          });
          node.data = payload.pending_po_index;
          this.gridApi.redrawRows({
            rowNodes: [node],
          })
        }
      })
    }
  }
  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      headerCheckboxSelection: true,
      checkboxSelection: true,
      sortable: false,
    },
    {
      headerName: "PO #",
      field: "po_code",
      width: 160,
      filter: false,
      sortable: false,
      exportRenderer: ({ value, data }) => {
        const { po_name } = data;
        return value || po_name || "N/A";
      },
      cellRendererFramework: ({ value, data }) => {
        const { id, po_name } = data;

        const href = `/react/pending_po_indices/${id}`;
        value = value || po_name || "N/A";

        return (
          <div>
            <a target="_blank" href={href}>
              {" "}
              {value}{" "}
            </a>
          </div>
        );
      },
    },
    {
      headerName: "User",
      field: "vendor.user.full_name",
      width: 190,
      filter: false,
      sortable: false,
      exportRenderer: ({ value }) => value && value.trim() ? value : 'N/A',
      cellRenderer: ({ value }) => value && value.trim() ? value : 'N/A'
    },
    {
      headerName: "Ship To",
      field: "company_address_id",
      width: 250,
      sortable: false,
      cellStyle: { padding: 0 },
      exportRenderer: ({ data }) => {
        const { ship_to } = data || {};
        const { title } = ship_to || {};
        return title;
      },
      cellStyle: { padding: 0 },
      cellRendererFramework: ({ value, data, node }) => {
        const { ship_to_addresses, id } = data;

        let addressList = [];
        if (ship_to_addresses && ship_to_addresses.length) {
          addressList = ship_to_addresses.map(({ id, title, affiliate_address }) => {
            if (affiliate_address) {
              return (
                <Option key={id} value={id}>
                  <div>{title} (Manager)</div>
                </Option>
              );
            }
            return (
              <Option key={id} value={id}>
                <div>{title}</div>
              </Option>
            );
          });
        }

        return (
          <Select
            key='3'
            size='small'
            maxTagTextLength={10}
            style={{ width: '100%' }}
            placeholder='Select Ship To'
            defaultValue={value}
            onChange={(company_address_id) => this.onShipToAddressChange(id, company_address_id, node)}>
            {addressList}
          </Select>
        )
      }
    },
    {
      headerName: "Created",
      field: "created_at",
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      },
    },
    {
      headerName: "Vendor",
      field: "vendor.name",
      width: 160,
      sortable: false,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      },
    }, {
      headerName: 'PO Status',
      field: 'pending_status',
      width: 300,
      sortable: false,
      cellStyle: { padding: 0 },
      exportRenderer: ({ value }) => value || 'N/A',
      cellRendererFramework: (params) => {

        const { value, data, node } = params;
        const { id } = data;
        let values = [
          'N/A',
          'Order Submitted to Vendor',
          'Confirmed',
          'Pending Payment',
          'Order Pending Shipment with Vendor',
          'Order Shipped by Vendor(Invoice Retrieved)',
          'Inbound to Amazon FBA',
          'Cancelled: Not Charged',
          'Cancelled: Refunded to Card',
          'Cancelled: Vendor Credit',
          'Sent to Client for Approval',
          'Order Paid (Waiting on shipment/invoice)',
          'Order Pending at 3PL (Ready for Recon)',
          'Completed'
        ];

        return (
          <Select
            backgroundColor="none"
            size="small"
            style={{ width: '100%' }}
            defaultValue={value !== null ? value : 'N/A'}
            onChange={(value) => this.statusHandle(id, value, node)}
          >
            {
              (values = values.map((value, i) => {
                return (
                  <Option key={i} value={value} id='select'>
                    <div>{value}</div>
                  </Option>
                );
              }))
            }
          </Select>
        );
      },
    },
    {
      headerName: "Credit Amount",
      field: "po_credit_amount",
      width: 130,
      sortable: false,
      editable: true,
      valueSetter: this.setCreditCharge,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value !== null? formatDefaultCurrency({ value }): 'N/A'}
            <Icon 
              type="edit"
              style={{ float: "right", fontSize: "16px", marginTop: "5px" }}
            />
          </div>
        )
      },
    },
    {
      headerName: "Missing",
      // field: "missing_quantity",
      width: 90,
      sortable: false,
      cellRenderer: ({ data }) => {
        const { missing_quantity: value } = data;
        if (value || value >= 0) {
          const { first_received_48_hours_ago } = data;
          if (first_received_48_hours_ago === false) {
            return 0;
          }
          return value;
        }
        return "N/A";
      },
    }, {
      headerName: '@Vendor',
      children: [{
        headerName: 'On Order',
        field: 'order_qty',
        width: 100,
        sortable: true,
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }, {
        headerName: 'On Invoice',
        field: 'total_on_invoice',
        width: 100,
        sortable: true,
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }]
    }, {
      headerName: '@3PL',
      children: [{
        headerName: 'Recieved',
        field: 'total_warehouse_received_quantity_in_units',
        width: 100,
        sortable: true,
        cellStyle: (params) => {
          const { data, value } = params;
          const { paid_qty } = data;
          if (value && value == paid_qty) {
            return {
              "background-color": "green",
              color: "white"
            }
          }
          else {
            return null;
          }
        },
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }, {
        headerName: 'Pending',
        field: 'total_warehouse_pending_quantity_in_units',
        width: 100,
        sortable: true,
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }, {
        headerName: 'Shipped',
        field: 'total_shipped_pack_to_amz_in_units',
        width: 100,
        sortable: true,
        cellStyle: (params) => {
          const { data, value } = params;
          const { total_warehouse_received_quantity } = data;
          if (value && value == total_warehouse_received_quantity) {
            return {
              "background-color": "green",
              color: "white"
            }
          }
          else {
            return null;
          }
        },
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }]
    }, {
      headerName: '@Amazon',
      children: [{
        headerName: 'Received',
        field: 'total_amz_received_quantity_in_units',
        width: 100,
        sortable: true,
        cellStyle: (params) => {
          const { data, value } = params;
          const { total_shipped_pack_to_amz } = data;
          if (value && value == total_shipped_pack_to_amz) {
            return {
              "background-color": "green",
              color: "white"
            }
          }
          else {
            return null;
          }
        },
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }, {
        headerName: 'Reimbursed',
        field: 'total_reimbursed',
        width: 100,
        sortable: true,
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        }
      }, {
        headerName: 'Missing',
        field: 'missing_quantity',
        width: 100,
        sortable: true,
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        }
      }]
    },
    {
      headerName: 'Cost',
      children: [{
        headerName: "Order",
        field: "order_e_cost",
        width: 120,
        sortable: true,
        cellRenderer: ({ value }) => this.formatAmount(value),
      },
      {
        headerName: "Invoice",
        field: "invoice_e_cost",
        width: 120,
        sortable: true,
        cellRenderer: ({ value }) => this.formatAmount(value),
      }]
    },
    {
      headerName: "Tracking #",
      field: "tracking_number",
      width: 130,
      sortable: true,
      cellStyle: ({ value }) =>
        !value || value.length === 0
          ? {
            "background-color": "red",
            color: "black",
            "text-align": "center",
          }
          : {
            "background-color": "#54FF48",
            "text-align": "center",
            color: "black",
          },
      editable: true,
      filter: false,
      exportRenderer: ({ value }) => value || 'N/A',
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <Tooltip title="You can add multiple Tracking IDs as comma separated">
            <div>
              {value ? value : "N/A"}
              <Icon
                type="edit"
                style={{ float: "right", fontSize: "16px", marginTop: "5px" }}
              />
            </div>
          </Tooltip>
        );
      },
      valueSetter: this.pendingPoUpdate,
    },
    {
      headerName: "Invoice #",
      field: "invoice_numbers",
      width: 120,
      filter: false,
      sortable: true,
      cellStyle: ({ value }) =>
        !value || value.length === 0
          ? {
            "background-color": "red",
            color: "white",
            "text-align": "center",
          }
          : {
            "background-color": "#54FF48",
            "text-align": "center",
            color: "black",
          },
      cellRenderer: ({ value }) => (value || 'N/A')
      // cellRendererFramework: (params) => {
      //   let { value } = params;
      //   return <div>{value.length ? value + "" : "N/A"}</div>;
      // },
    },
    {
      headerName: "Invoice Link/Credit Memo",
      field: "invoice_file.url",
      width: 420,
      filter: false,
      sortable: false,
      cellStyle: ({ value }) =>
        !value || value.length === 0
          ? {
            "background-color": "red",
            color: "white",
            "text-align": "center",
          }
          : {
            "background-color": "#54FF48",
            "text-align": "center",
            color: "black",
          },
      exportRenderer: ({ value }) => value || 'N/A',
      cellRendererFramework: (params) => {

        let { value, data } = params;
        const { downloadVendorInvoice } = this.props;
        const { cpo_invoice_urls, vendor } = data || {};
        const { user } = vendor || {};

        const urls = cpo_invoice_urls?.map((invoice_url, index) => {
          const tagContentArray = invoice_url?.split('/');
          const tagContentSplitted = tagContentArray[tagContentArray.length - 1];
          const tagContent = `${tagContentSplitted}`;

          return (
            <ButtonGroup style={{ marginLeft: '0.3rem' }}>
              <Button size="small" type="primary">{tagContent}</Button>
              <Popconfirm
                placement='bottomRight'
                title='Are you sure you want to delete this vendor Invoice?'
                onConfirm={() => this.deleteInvoiceUrl({ pending_po_indeces_id: data?.id, invoice_url, params })}
                okText='Yes'
                cancelText='No'
              >
                <Button type="primary" size="small" icon="close" />
              </Popconfirm>
              <Button type="primary" size="small" icon="download" onClick={() => downloadVendorInvoice(invoice_url, tagContent)} />
            </ButtonGroup>
          )
        })
        return urls
      },
      valueSetter: this.pendingPoUpdate,
    },
    {
      headerName: 'Received At',
      field: 'received_at',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'Credit Charge',
      field: 'credit_charge',
      width: 130,
      sortable: true,
      editable: true,
      valueSetter: this.setCreditCharge,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {formatDefaultCurrency({ value })}
            <Icon
              type="edit"
              style={{ float: "right", fontSize: "16px", marginTop: "5px" }}
            />
          </div>

        )
      }
    },
    {
      headerName: 'Expected Delivery At',
      field: 'expected_delivery_at',
      width: 180,
      sortable: true,
      cellRendererFramework: ({ value, data }) => {
        const { id } = data || {};
        return (
          <DatePicker
            size="small"
            defaultValue={value ? moment(value, 'YYYY-MM-DD') : ""}
            onChange={(date) => this.expectedDeleiveryDate(date, id)
            }
          />
        )
      }
    },
    {
      headerName: "Actions",
      width: 210,
      sortable: false,
      pinned: "right",
      cellRendererFramework: (params) => {
        const { data } = params;
        const { invoice_file, received_quantity, id: pendingPoIndexId, po_for_distro, invoice_urls, charged } = data || {};
        const { fileList } = this.state;
        const disableUploadInvoicePdf = () => {
          return (
            <Upload
              fileList={fileList}
              onChange={(file) => this.uploadFile(file, data?.id, params)}
              beforeUpload={() => {
                return false;
              }}
              {...this.uploadFileProps}
            >
              <Tooltip title="Upload Vendor Invoice Link/Credit Memo">
                <Button
                  style={{ width: 35, marginRight: "5px" }}
                  size="small"
                >
                  <Icon type="upload" />
                </Button>
              </Tooltip>
            </Upload>
          );
        };

        const showDeleteButton = () => {
          if (received_quantity > 0) {
            return (
              <Tooltip title="You cannot remove as some quantity is already received.">
                <Button
                  disabled
                  style={{ width: 35, marginRight: "5px" }}
                  size="small"
                >
                  <Icon type="delete" />
                </Button>
              </Tooltip>
            );
          }

          return (
            <Popconfirm
              placement="left"
              title="Are you sure you want to remove this Pending Po?"
              onConfirm={() => this.handleDeletePoIndices(data)}
              okText="Yes"
              cancelText="No"
              disabled={charged}
            >
              <Tooltip title={charged ? 'You cannot delete as PO is already charged' : 'Delete po'}>
                <Button style={{ width: 35, marginRight: "5px" }} size="small" disabled={charged}>
                  <Icon type="delete" />
                </Button>
              </Tooltip>
            </Popconfirm>
          );
        };

        return (
          <div>
            {showDeleteButton()}
            <Tooltip placement="left" title='Export Expiration Date'>
              <Button
                style={{ width: 35, marginRight: "5px" }}
                size="small"
                onClick={() => {
                  this.handleExportForExpiryDates(pendingPoIndexId);
                }}
              >
                <Icon type="file-excel" />
              </Button>
            </Tooltip>
            <Tooltip placement="left" title="Download PO Invoice">
              <Button
                style={{ width: 35, marginRight: "5px" }}
                size="small"
                onClick={() => {
                  if (invoice_file && invoice_file.url) {
                    this.handleDownloadVendorInvoice(invoice_file);
                  } else {
                    this.handleDownloadPurchaseOrderPDF(data);
                  }
                }}
              >
                <Icon type='download' />
              </Button>
            </Tooltip>
            <Tooltip placement="left" title={po_for_distro ? invoice_urls.length ? 'Download Approved Invoices' : 'No Invoice To Download' : 'Not A Distro PO'}>
              <Button
                style={{ width: 35, marginRight: "5px" }}
                size="small"
                disabled={!po_for_distro}
                onClick={() => invoice_urls?.length && this.handleDownloadApprovedInvoices(invoice_urls)}
              >
                <Icon type='download' />
              </Button>
            </Tooltip>
            {disableUploadInvoicePdf()}
          </div>
        );
      },
    },
  ];

  handleDownloadApprovedInvoices = (invoice_urls) => {
    this.setState({ isApprovedInvoiceDownloading: true });
    const promises = invoice_urls.map((url) => {
      return axios({
        method: 'GET',
        url,
        responseType: 'blob',
        headers: {
          'Content-Type': 'application/pdf',
          'Access-Control-Allow-Origin': '*'
        }
      }).catch(() => this.setState({ isApprovedInvoiceDownloading: false }))
    })
    axios.all(promises).then((responses) => {
      responses.forEach((res, index) => {

        const { data } = res || {};
        if (data) {
          const blob = new Blob([data], { type: 'arraybuffer' });
          FileSaver.saveAs(blob, `Approved_Invoice_${index}.pdf`);
        }
      });
    }).then(() => this.setState({ isApprovedInvoiceDownloading: false })
    ).catch(() => this.setState({ isApprovedInvoiceDownloading: false }));
  }

  deleteInvoiceUrl = ({ pending_po_indeces_id, invoice_url, params }) => {
    const { node } = params
    const { deleteVendorInvoice } = this.props || {};
    deleteVendorInvoice({ pending_po_indeces_id, invoice_url }).then((response) => {
      const { pending_po_index } = response;
      if (pending_po_index) {
        node.data = pending_po_index;
        this.gridApi.redrawRows({
          rowNodes: [node],
        });
      }
    })
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPendingPoIndices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPendingPoIndices();
  };

  onPageChange = (pageNumber) => {
    const { getPendingPoIndices, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getPendingPoIndices();
  };

  onSortChange = (params) => {
    const { setSortOptions, getPendingPoIndices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions.order = sort;
        sortOptions.column_to_sort = colId;
      });
    }

    setSortOptions(sortOptions);
    getPendingPoIndices();
  };

  refreshGrid = () => {
    const { getPendingPoIndices, getVendors, getStatsForPendingPoIndices } = this.props;

    getPendingPoIndices();
    getVendors();
    getStatsForPendingPoIndices();
  };

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortingOrder: ['desc', 'asc', null]
  };

  gridReady = (params) => {
    const { currentUser } = this.props;
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;

    if (currentUser && (!currentUser.is_admin)) {
      this.columnApi.setColumnVisible('vendor.user.full_name', false);
    }
  };

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPendingPoIndices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPendingPoIndices();
  }, 500);

  selectPoStatus = (status) => {
    const {
      setPoStatusFilter,
      setPageNumber,
      getPendingPoIndices
    } = this.props;

    setPoStatusFilter(status);
    setPageNumber(1);
    getPendingPoIndices();
  };

  selectUser = (userId) => {
    const {
      setUserFilter,
      setPageNumber,
      getPendingPoIndices,
      getStatsForPendingPoIndices,
    } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getPendingPoIndices();
    getStatsForPendingPoIndices();
  };

  selectVendorFilter = (vendorId) => {
    const {
      setVendorNameFilter,
      setPageNumber,
      getPendingPoIndices
    } = this.props;

    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getPendingPoIndices();
  };

  handleExportAsXslx = () => {
    const { getExportPendingPoIndices } = this.props;

    getExportPendingPoIndices({ withoutPagination: true })
      .then(({ pendingPoIndices }) => {
        if (!pendingPoIndices || !pendingPoIndices.length) return;

        const columns = this.columnApi
          .getAllDisplayedColumns()
          .map(({ colDef }) => colDef)
          .filter(({ headerName }) => headerName && headerName !== 'Actions');

        exportAsXlsx({
          gridData: pendingPoIndices,
          columns,
          sheetName: 'Sales',
          fileName: `sales_${Date.now()}`,
        });
      });
  }

  handleRowSelected = () => {
    const rows = this.gridApi.getSelectedRows();
    this.setState({ selectedRows: rows });
  }

  handleReconExcel = () => {
    const { getReconExcel } = this.props;
    const { selectedRows } = this.state;
    const ids = selectedRows.map(({ id }) => id);

    getReconExcel({ ids }).then(({ link }) => {
      if (!link) return;

      const anchor = document.createElement('a');
      anchor.href = link;
      // anchor.href = 'https://fba-skynets-csvs.s3.amazonaws.com/April_2020_1177_vina728%40gmail.com.pdf'
      anchor.setAttribute('download', `RECON._EXCEL_${Date.now()}.pdf`);
      anchor.click();
    });
  }

  handleGrandTotalExportAsXslx = () => {
    const { getExtraReconExel } = this.props;
    const { selectedRows } = this.state;
    const ids = selectedRows.map(({ id }) => id);

    getExtraReconExel({ ids }).then(({ link }) => {
      if (!link) return;

      const anchor = document.createElement('a');
      anchor.href = link;
      anchor.setAttribute('download', `RECON._GRAND_EXCEL_${Date.now()}.xlsx`);
      anchor.click();
    });
  }

  openOrdersDrawer = () => {
    this.setState({ isLoadingOrdersSummary: true })
    const { getOrdersDetails } = this.props;
    getOrdersDetails().then(() => {
      this.setState({ openOrdersDrawer: true, isLoadingOrdersSummary: false })
    })
  }

  closeOrderDrawer = () => {
    this.setState({ openOrdersDrawer: false })
  }

  render() {
    const {
      pendingPoIndices,
      currentUser
    } = this.props;
    const {
      pagination,
      vendors,
      stats,
      users,
      total_records,
      purchaseOrders,
      fetching,
      fetchingUsers,
      fetchingStats,
      fetchingVendors
    } = pendingPoIndices;
    let vendorNamesList = [];
    const { isApprovedInvoiceDownloading } = this.state;
    const statuses = pendingPoStatus.map(({ key, value }) => {
      return <Option key={key}>{value}</Option>;
    });
    const usersList = users.map(({ id, full_name, email }) => {
      return <Option key={id}>{full_name && full_name.trim() ? full_name : email}</Option>;
    });
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({ id, name }) => {
        return <Option key={id}>{name}</Option>;
      });
    }

    const { selectedRows, isLoadingOrdersSummary } = this.state
    const isAdmin = (currentUser && currentUser.is_admin) || false;
    return (
      <div
        id="mainDivForPendingPoIndices"
        style={{ height: "100%", marginLeft: "-20px", marginRight: "-20px" }}
      >
        <div style={{ padding: '10px', borderBottom: '1px solid' }}>
          <Spin tip="Loading..." spinning={fetchingStats}>
            <Stats
              {...stats}
            />
          </Spin>
        </div>
        <div style={{ height: 'calc(100% - 109px)' }}>
          <Spin tip='Downloading...' spinning={isApprovedInvoiceDownloading}>
            <PageHeader
              style={{ height: "90px" }}
              title="Confirmed Purchase Orders"
              extra={[
                isAdmin &&
                <SuperSelect
                  key="1"
                  showSearch
                  allowClear
                  optionFilterProp='children'
                  style={{ width: "190px", marginRight: 5 }}
                  loading={fetchingUsers}
                  placeholder="Select User"
                  onChange={this.selectUser}
                  notFoundContent={
                    <div style={{ textAlign: 'center' }}>
                      Not Found
                    </div>
                  }>
                  {usersList}
                </SuperSelect>,
                <Select
                  key="2"
                  showSearch
                  getPopupContainer={trigger => trigger.parentNode}
                  allowClear
                  optionFilterProp="children"
                  style={{ width: "220px", marginRight: 5 }}
                  placeholder="Select PO Status"
                  onChange={this.selectPoStatus}
                >
                  {statuses}
                </Select>,
                <Select
                  key="3"
                  allowClear
                  showSearch
                  getPopupContainer={trigger => trigger.parentNode}
                  loading={fetchingVendors}
                  optionFilterProp="children"
                  style={{ width: "190px", marginRight: 5 }}
                  placeholder="Search by Vendors"
                  onChange={this.selectVendorFilter}
                >
                  {vendorNamesList && vendorNamesList}
                </Select>,
                <Input
                  suffix={
                    <Tooltip title="PO #/Tracking #">
                      <Icon type="question-circle" />
                    </Tooltip>
                  }
                  key="4"
                  onChange={(e) => {
                    e.persist();
                    this.onKeywordFilterChange(e);
                  }}
                  placeholder="Search ..."
                  style={{ width: 200, marginRight: '-5px' }}
                />,
                <div style={{ marginTop: '5px' }}>
                  <div style={{ float: 'right' }}>
                    <Button
                      style={{ marginRight: '2px' }}
                      key='orders_drawer'
                      type='primary'
                      onClick={this.openOrdersDrawer}
                      loading={isLoadingOrdersSummary}
                    >
                      Purchase Orders Summary
                    </Button>
                    <Button
                      style={{ marginRight: '2px' }}
                      key='export-sale-data'
                      onClick={this.handleExportAsXslx}
                      type='primary'
                    >
                      Export
                    </Button>
                    <Button
                      disabled={!selectedRows || !selectedRows.length}
                      key='export-recon-data'
                      onClick={this.handleReconExcel}
                      icon='file-excel'
                      type='primary'
                      style={{ marginRight: '2px' }}
                    >
                      Recon. Excel
                    </Button>
                  </div>
                </div>
              ]}
            />
            <div style={{ height: 'calc(100% - 90px)' }}>
              <Spin tip="Loading..." spinning={fetching}>
                <div
                  className="ag-theme-balham"
                  style={{ height: '100%', padding: "10px" }}
                >
                  <AgGridReact
                    reactNext={true}
                    onGridReady={this.gridReady}
                    rowSelection="multiple"
                    deltaRowDataMode={false}
                    animateRows={true}
                    columnDefs={this.columnDefinitions}
                    rowData={purchaseOrders}
                    rowHeight={30}
                    enableCellTextSelection={true}
                    getRowNodeId={({ id }) => id}
                    pagination={false}
                    suppressRowClickSelection={true}
                    suppressPaginationPanel={true}
                    suppressScrollOnNewData={true}
                    sideBar={sideBar}
                    defaultColDef={this.defaultColDef}
                    onSortChanged={this.onSortChange}
                    onRowSelected={this.handleRowSelected}
                    onFilterChanged={this.onFilterChange}
                  />
                </div>
              </Spin>
              <div style={{ marginTop: "5px", marginBottom: "3px", height: "23px" }}>
                <Row gutter={24}>
                  <Col span={22}>
                    <Pagination
                      style={{ float: "right" }}
                      current={pagination.pageNumber}
                      defaultPageSize={pagination.pageSize}
                      pageSizeOptions={["25", "50", "100"]}
                      showSizeChanger
                      onShowSizeChange={this.onPageSizeChange}
                      showQuickJumper
                      total={total_records}
                      onChange={this.onPageChange}
                      showTotal={(total, [start, end]) =>
                        `${start}-${end} of ${total} items`
                      }
                    />
                  </Col>
                  <Col span={1}>
                    <div>
                      <Button
                        onClick={this.refreshGrid}
                        key='refresh'
                        type="primary"
                        icon="reload"
                      ></Button>
                    </div>
                  </Col>
                </Row>
              </div>
            </div>
          </Spin>
        </div>
        <OrdersProgressDrawer
          {...this.props}
          {...this.state}
          close={this.closeOrderDrawer}
        />
      </div>
    );
  }
}

export default Grid;
