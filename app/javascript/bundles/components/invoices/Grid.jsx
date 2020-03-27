import React from "react";
import { Empty, Tooltip, Spin, Row, Col, PageHeader, Divider, Icon, Input, InputNumber, Checkbox, Button, Modal, notification } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { findIndex } from 'lodash';
import moment from 'moment';
import { getCustomerInvoicePDF } from '../../actions/utils/generatePDF';

const InputGroup = Input.Group;
const { confirm } = Modal;

const formatValue = (value) => {
  value = (value || 0);
  return `$${value.toFixed(2)}`;
}

class Grid extends React.Component {
  state = {
    showChargeModal: false,
    prepChecked: false
  }

  componentDidMount() {
    const { getInvoice } = this.props;
    getInvoice();
  }

  componentWillReceiveProps(nextProps, nextState) {
    if (!nextProps.fetching) {
      const { invoice, invoiceItems, chargeList } = nextProps;

      if (invoice.id) {
        const [pdfDoc, previewPDF] = getCustomerInvoicePDF({
          invoice,
          invoiceItems,
          chargeList
        });

        this.setState({ previewPDF });
        this.pdfDoc = pdfDoc;

        if (this.chargeGridApi) {
          this.chargeGridApi.setRowData(chargeList);
        }
      }
    }
  }

  quantityInput = React.createRef()
  nameInput = React.createRef()
  priceInput = React.createRef()

  chargeQuantitySetter = (params) => {
    const { updateCharge } = this.props;
    let { newValue, oldValue } = params;

    let isValueChanged = false;
    if (newValue) {
      newValue = parseInt(newValue, 10);
      oldValue = parseInt(oldValue, 10);

      if (newValue >= 0 && newValue !== oldValue) {
        params.data.units = newValue;
        isValueChanged = true;

        updateCharge(params.data);
      }
    }

    return isValueChanged;
  }
  chargePriceSetter = (params) => {
    const { updateCharge } = this.props;
    let { newValue, oldValue } = params;

    let isValueChanged = false;
    if (newValue) {
      newValue = parseFloat(newValue);
      oldValue = parseFloat(oldValue);

      if (newValue >= 0 && newValue !== oldValue) {
        params.data.unit_price = newValue;
        isValueChanged = true;

        updateCharge(params.data);
      }
    }

    return isValueChanged;
  }

  costPriceSetter = (params) => {
    const { updateCostPriceOfInvoiceItem } = this.props;
    let { newValue, oldValue } = params;
    const { id } = params.data;

    let isValueChanged = false;
    if (newValue) {
      newValue = parseFloat(newValue);
      oldValue = parseFloat(oldValue);

      if (newValue >= 0 && newValue !== oldValue) {
        params.data.cost = newValue;
        isValueChanged = true;

        updateCostPriceOfInvoiceItem({
          id,
          costPrice: newValue
        });
      }
    }

    return isValueChanged;
  }

  packQuantitySetter = (params) => {
    const { updatePackQuantityOfInvoiceItem } = this.props;
    let { newValue, oldValue } = params;
    const { id, quantity_in_case } = params.data;

    let isValueChanged = false;
    if (newValue) {
      newValue = parseInt(newValue, 10);
      oldValue = parseInt(oldValue, 10);

      if (newValue >= 0 && newValue !== oldValue) {
        params.data.pack_quantity = newValue;
        isValueChanged = true;
        updatePackQuantityOfInvoiceItem({
          id,
          packQuantity: newValue,
          single: (parseInt(quantity_in_case) * newValue)
        });
      }
    }

    return isValueChanged;
  }
  packCountSetter = (params) => {
    const { updatePackCountOfInvoiceItem } = this.props;
    let { newValue, oldValue } = params;
    const { id, pack_quantity } = params.data;

    let isValueChanged = false;
    if (newValue) {
      newValue = parseInt(newValue, 10);
      oldValue = parseInt(oldValue, 10);

      if (newValue >= 0 && newValue !== oldValue) {
        params.data.quantity_in_case= newValue;
        isValueChanged = true;
        updatePackCountOfInvoiceItem({
          id,
          packCount: newValue,
          single: (parseInt(pack_quantity) * newValue)
        });
      }
    }

    return isValueChanged;
  }

  handlePrepFee = (prep) => {
    const { updateIncludePrepFee } = this.props;
    const { e, data } = prep;
    const { id } = data; 
    const { target } = e;
    const { checked } = target;
    
    updateIncludePrepFee({
      id,
      IncludePrepFee: !checked 
    })
  }

  packCountSetter = (params) => {
    const { updatePackCountOfInvoiceItem } = this.props;
    let { newValue, oldValue } = params;
    const { id, pack_quantity } = params.data;

    let isValueChanged = false;
    if (newValue) {
      newValue = parseInt(newValue, 10);
      oldValue = parseInt(oldValue, 10);

      if (newValue >= 0 && newValue !== oldValue) {
        params.data.quantity_in_case = newValue;
        isValueChanged = true;

        updatePackCountOfInvoiceItem({
          id,
          quantity_in_case: newValue,
          single: (parseInt(newValue) * )
        });
      }
    }

    return isValueChanged;
  }

  handleInvoiceUpdate = () => {
    const { updateInvoice } = this.props;
    updateInvoice();
  }

  columnDefinitions = [
    {
      headerName: "Item Description",
      field: "title",
      width: 190,
      pinned: 'left',
      filter: "agTextColumnFilter",
      filterParams: {
        filterOptions:['contains']
      }
    },
    {
      headerName: "SKU",
      field: "vendor_sku",
      width: 100,
      filter: "agTextColumnFilter",
      filterParams: {
        filterOptions:['contains']
      }
    },
    {
      headerName: "Shipped Packs",
      field: "pack_quantity",
      width: 130,
      editable: true,
      filter: false,
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.packQuantitySetter
    },
    {
      headerName: "PC",
      field: "quantity_in_case",
      width: 130,
      editable: true,
      filter: false,
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.packCountSetter
    },
    {
      headerName: "Cost",
      field: "cost",
      width: 100,
      editable: true,
      filter: false,
      cellRendererFramework: (params) => {
        let { value } = params;
        value = (value || 0).toFixed(2);

        return (
          <div>
            ${value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.costPriceSetter
    },
    {
      headerName: "PC",
      field: "quantity_in_case",
      width: 130,
      editable: true,
      filter: false,
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.packCountSetter
    },
    {
      headerName: "Remove Cost",
      width: 120,
      pinned: 'right',
      filter: false,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      cellRenderer: (params) => {
        const { vendor_sku } = params.data;
        const { invoiceItems } = this.props;

        const index = findIndex(invoiceItems, { vendor_sku, include_cost: false });

        if (index !== -1) {
          params.node.setSelected(true);
        }
      }
    },
    {
      headerName: "Remove Prep Fee",
      width: 140,
      filter: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { include_prep_fee } = data;
        return (
          <div>
            <Checkbox
            defaultChecked={!include_prep_fee}
            onChange={(e) => this.handlePrepFee({ e, data })}
          >
          </Checkbox>
          </div>
        );
      }
    }
  ];

  chargeListColumnDefinitions = [
    {
      headerName: "Charge Name",
      field: "charge_type",
      width: 190,
      pinned: 'left'
    },
    {
      headerName: "Units",
      field: "units",
      width: 100,
      editable: true,
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.chargeQuantitySetter
    },
    {
      headerName: "Price",
      field: "unit_price",
      width: 100,
      editable: true,
      cellRendererFramework: (params) => {
        let { value } = params;
        value = (value || 0).toFixed(2);

        return (
          <div>
            ${value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.chargePriceSetter
    },
    {
      headerName: "Total",
      width: 100,
      cellRendererFramework: (params) => {
        const { units, unit_price } = params.data;
        let value = (units || 0) * (unit_price || 0);
        value = value.toFixed(2);

        return (
          <div>
            ${value}
          </div>
        );
      },
    },
    {
      headerName: "Actions",
      width: 100,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { removeCharge } = this.props;

        const { charge_type } = params.data;

        return (
          <div style={{ textAlign: 'center' }}>
            <Button
              key="delete"
              className="primary"
              style={{ height: '25px', padding: '5px', paddingTop: '2px' }}
              onClick={() => this.handleRemoveCharge(charge_type)}
              >
                <Icon type="delete" theme="filled" />
            </Button>
          </div>
        );
      },
    }
  ];

  handleRemoveCharge = (charge_type) => {
    const { removeCharge } = this.props;

    confirm({
      title: 'Are you sure, you want to remove the charge?',
      onOk() {
        removeCharge(charge_type);
      },
      onCancel() {
      },
    });
  }

  downloadPDF = () => {
    const { invoice } = this.props;
    this.pdfDoc.save(`${invoice.name}.pdf`);
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    filter: true
  };

  handleSelectionChange = (params) => {
    const { updateCostIncludedOfInvoiceItems, invoiceItems } = this.props;
    const invoiceItemIdList = params.api.getSelectedNodes().map(({ data }) => data.id);

    updateCostIncludedOfInvoiceItems({ invoiceItemIdList });
  }

  onInvoiceNameChange = (event) => {
    const { updateInvoiceData } =  this.props;
    const name = event.target.value;

    if (name) {
      updateInvoiceData({ name });
    } else {
      notification['error']({
        placement: 'bottomRight',
        message: 'Invoice',
        description: 'Please enter valid name !!',
      });
    }
  };

  handleInvoiceDataUpdate = (event, key) => {
    const { updateInvoiceData } =  this.props;

    let value = event.target.value;
    if (value === '') value = null;

    if ((value === null) || (value && parseFloat(value) >= 0)) {
      const payload = {};
      payload[key] = (value && parseFloat(value)) || null;
      updateInvoiceData(payload);
    }
  }

  handleOk = (e) => {
    let name = this.nameInput.current.state.value;
    let quantity = this.quantityInput.current.state.value;
    let price = this.priceInput.current.state.value;

    const { addCharge, chargeList } = this.props;

    if (name && quantity && price) {
      quantity = parseInt(quantity, 10);
      price = parseFloat(price);

      const index = findIndex(chargeList, { name });
      if (index === -1 && quantity >= 1 && price > 0) {
        addCharge({
          charge_type: name,
          units: quantity,
          unit_price: price
        });

        this.setState({ showChargeModal: false });

        this.nameInput.current.state.value = '';
        this.quantityInput.current.state.value = '1';
        this.priceInput.current.state.value = '';

      } else {
        if (index !== -1) {
          notification['error']({
            placement: 'bottomRight',
            message: 'Add Charge',
            description: 'Charge already exist by this name!',
          });
        } else {
          notification['error']({
            placement: 'bottomRight',
            message: 'Add Charge',
            description: 'Please enter valid values !',
          });
        }
      }
    } else {
      notification['error']({
        placement: 'bottomRight',
        message: 'Add Charge',
        description: 'Please enter valid values !',
      });
    }
  };

  handleCancel = (e) => {
    this.setState({ showChargeModal: false });
  };

  showModal = () => {
    this.setState({ showChargeModal: true });
  };

  emailPDF = () => {
    const { previewPDF } = this.state;
    const { sendEmail } = this.props;

    confirm({
      title: 'Are you sure, you want to send Email',
      onOk() {
        sendEmail(previewPDF);
      },
      onCancel() {
      },
    });
  }

  showApproveConfirm = () => {
    const { previewPDF } = this.state;
    const { approveInvoice } = this.props;
    confirm({
      okText: 'Yes',
      cancelText: 'No',
      title: 'Are you sure you want to approve this invoice?',
      onOk() {
        approveInvoice(previewPDF, moment().format('LL'));
      },
      onCancel() {
      },
    });
  }

  showUnApproveConfirm = () => {
    const { unapproveInvoice } = this.props;
    confirm({
      okText: 'Yes',
      cancelText: 'No',
      title: 'Are you sure you want to unapprove this invoice?',
      onOk() {
        unapproveInvoice();
      },
      onCancel() {
      },
    });
  }

  goToTransport = () => {
    const { invoice } = this.props;
    window.open(`/inbound_shipments/${invoice.inbound_shipment_id}`);
  }

  showApproveOrUnApproveButton = () => {
    const { invoice, pendingChanges } = this.props;

    if (!invoice.approval_date) {
      if (!pendingChanges) {
        return (
          <Tooltip key="approve" title='Approve Invoice'>
            <Button
              onClick={() => this.showApproveConfirm()}>
              <Icon type='check-circle'/> Approve
            </Button>
          </Tooltip>
        );
      }

      return (
        <Tooltip key="approve" title='Please save changes first !'>
          <Button disabled>
            <Icon type='check-circle'/> Approve
          </Button>
        </Tooltip>
      );
    } else {
      if (!pendingChanges) {
        return (
          <Tooltip key="unapprove" title='Unapprove Invoice'>
            <Button
              onClick={() => this.showUnApproveConfirm()}>
              <Icon type="close-square" /> Unapprove
            </Button>
          </Tooltip>
        );
      }

      return (
        <Tooltip key="unapprove" title='Please save changes first !'>
          <Button disabled>
          <Icon type="close-square" /> Unapprove
          </Button>
        </Tooltip>
      );
    }
  }

  showSaveChangesButton = () => {
    const { invoice, pendingChanges } = this.props;

    if (!invoice.approval_date && pendingChanges) {
      return (
        <Tooltip key="save" title='Update Invoice'>
          <Button key="saveButton" type="primary" onClick={this.handleInvoiceUpdate}>
          <Icon type="save" />
            Save Changes
          </Button>
        </Tooltip>
      )
    }

    if (invoice.approval_date) {
      return (
        <Tooltip key="save" title="Approved invoice cannot be updated">
          <Button disabled key="saveButton" type="primary">
          <Icon type="save" />
            Save Changes
          </Button>
        </Tooltip>
      );
    }

    return (
      <Tooltip key="save" title="Please made some changes to update">
        <Button disabled key="saveButton" type="primary">
        <Icon type="save" />
          Save Changes
        </Button>
      </Tooltip>
    );
  }

  showEmailButton = () => {
    const { pendingChanges } = this.props;

    if (!pendingChanges) {
      return (
        <Tooltip key="email" title='Email Invoice'>
          <Button key="emailButton" onClick={this.emailPDF}>
          <Icon type="mail" />
            Email
          </Button>
        </Tooltip>
      );
    }

    return (
      <Tooltip key="email" title='Please save changes first !'>
        <Button disabled key="emailButton">
        <Icon type="mail" />
          Email
        </Button>
      </Tooltip>
    )
  }

  showDownloadButton = () => {
    const { pendingChanges } = this.props;

    if (!pendingChanges) {
      return (
        <Tooltip key="download" title='Download Invoice'>
          <Button key="downloadButton" onClick={this.downloadPDF}>
          <Icon type="download" />
            Download
          </Button>
        </Tooltip>
      );
    }

    return (
      <Tooltip key="download" title='Please save changes first !'>
        <Button disabled key="downloadButton">
        <Icon type="download" />
          Download
        </Button>
      </Tooltip>
    );
  }

  invoiceEditTemplate = () => {
    const { invoice, invoiceItems, chargeList } = this.props;
    const showSpinner = !invoice.approval_date;

    const antIcon = <Icon type="warning" style={{ fontSize: 40, color: 'red' }}/>;

    return (
      <Col span={13} style={{ height: '100%', overflowY: 'auto' }}>
        <Spin id="editInvoiceTemplate" size="large" tip='You cannot edit approved invoice!' indicator={antIcon} spinning={!showSpinner}>
        <PageHeader
          style={{ border: '1px solid rgb(235, 237, 240)', marginTop: '-9px', marginRight: '-20px', height:'56px' }}
          title="Invoice:"
          subTitle={<Input
            key='invoice_name'
            onChange={this.onInvoiceNameChange}
            value={invoice.name} />}
          extra={[
            <Tooltip key="transport" title='Go to Transport Plan page'>
              <Button key="transportButton" onClick={this.goToTransport}>
                <Icon type="car" />
              </Button>
            </Tooltip>,
            <Tooltip key="charge" title='Add New Charge'>
              <Button key="chargeButton" onClick={this.showModal}>
                <Icon type="plus-circle" />
                Custom Charge
              </Button>
            </Tooltip>,
            this.showSaveChangesButton()
          ]}
        />

        <div
          className="ag-theme-balham"
          style={{ height: "calc(100% - 56px - 35px - 40%)", padding: "5px" }}
        >
          <AgGridReact
            reactNext={true}
            rowSelection="multiple"
            floatingFilter="true"
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            rowData={invoiceItems}
            rowHeight={30}
            getRowNodeId={({ id }) => (id)}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            defaultColDef={this.defaultColDef}
            onSelectionChanged={this.handleSelectionChange}
          />
        </div>

        <div
          className="ag-theme-balham"
          style={{ height: "40%", padding: "5px" }}
        >
          <AgGridReact
            onGridReady={(params) => this.chargeGridApi = params.api}
            reactNext={true}
            rowSelection="multiple"
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.chargeListColumnDefinitions}
            rowData={chargeList}
            rowHeight={30}
            getRowNodeId={({ charge_type }) => (charge_type)}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            defaultColDef={this.defaultColDef}
          />
        </div>

        <Divider style={{ marginTop: '5px', marginBottom: '5px' }} />

        <Row gutter={16}>
          <Col span={8}>
            <Input
              key='discount'
              addonBefore="Discount: "
              addonAfter="$"
              onChange={(e) => this.handleInvoiceDataUpdate(e, 'discount')}
              value={invoice.discount || ''} />
          </Col>

          <Col span={8}>
            <Input
              type='number'
              key='taxRate'
              addonBefore="Tax Rate: "
              addonAfter="%"
              onChange={(e) => this.handleInvoiceDataUpdate(e, 'tax_rate')}
              value={invoice.tax_rate || ''} />
          </Col>

          <Col span={8}>
            <Input
              key='shippingFee'
              addonBefore="Shipping Fee: "
              onChange={(e) => this.handleInvoiceDataUpdate(e, 'shipping_handling_fee')}
              value={invoice.shipping_handling_fee || ''} />
          </Col>
        </Row>

        {this.state.showChargeModal
          ? (<Modal
                title="Add New Charge"
                visible={this.state.showChargeModal}
                onOk={this.handleOk}
                onCancel={this.handleCancel}
                maskClosable={false}
              >
                <div style={{ marginBottom: 16 }}>
                  <Input key='name' addonBefore="Name: " ref={this.nameInput} />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Input key='quantity' addonBefore="Units: " ref={this.quantityInput} defaultValue={1}/>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Input key='price' addonBefore="Price: " ref={this.priceInput}/>
                </div>
              </Modal>)
          : (<div/>)
        }
        </Spin>
      </Col>
    );

  };

  render() {
    const { previewPDF } = this.state;
    const { invoice, invoiceItems, chargeList, fetching } = this.props;

    const showLoading = (fetching || !invoice.id);
    return (
      <div id="mainDivForInvoices" style={{ height: '100%' }}>
        <Spin tip='Loading...' spinning={showLoading}>
          <Row gutter={16} style={{ height: '100%', backgroundColor: '#FAFAFA' }}>
            {this.invoiceEditTemplate()}
            <Col span={11} style={{ height: '100%', overflowY: 'auto' }}>
              <PageHeader
                style={{ border: '1px solid rgb(235, 237, 240)', marginTop: '-9px', backgroundColor: '#FAFAFA' }}
                title="Preview"
                extra={[
                  this.showApproveOrUnApproveButton(),
                  this.showDownloadButton(),
                  this.showEmailButton()
                ]}
                />
              <iframe src={ previewPDF } type="application/pdf" style={{
                  overflow: 'auto',
                  width: '100%',
                  height: 'calc(100% - 56px)',
                }} internalinstanceid="30" >
              </iframe>
            </Col>
          </Row>
        </Spin>
      </div>
    );
  }
}

export default Grid;

