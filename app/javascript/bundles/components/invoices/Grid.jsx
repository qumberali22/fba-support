import React from "react";
import { Row, Col, PageHeader, Divider, Icon, Input, InputNumber, Checkbox, Button, Modal, notification } from 'antd';
import JsPDF from 'jspdf';
import { AgGridReact } from "ag-grid-react";
import 'jspdf-autotable';
import { findIndex, upperFirst, isEmpty } from 'lodash';

const InputGroup = Input.Group;
const { confirm } = Modal;

const PREP_FEE_LIST = {
  polybagging: 0.46,
  taping: 0.24,
  bundle: 0.46,
  bubblewrapping: 0.80,
  labeling: 0.22
};

const PALLETE_CHARGES = 15;
const PALLETE_LABEL_CHARGES = (4 * 0.18);
const BOX_LABEL_CHARGES = 0.22;
const MIX_2D_LABEL_CHARGES = 0.22;
const WAREHOUSE_CHARGES = 2;
const SOLD_AS_SET_CHARGES = 0.18;

const DISCOUNT = 0;
const TAX_RATE = 0;

const formatValue = (value) => {
  value = (value || 0);
  return `$${value.toFixed(2)}`;
}

const getMappedInvoiceItems = ({ invoice, invoiceItems, chargeList }) => {
  let prepTotal = 0;
  let subTotal = 0;
  const mappedData = invoiceItems.map((invoiceItem) => {
    const {
      title,
      quantity,
      single,
      quantity_in_case: quantityInCase,
      cost: costPrice,
      pack_quantity: packQuantity,
    } = invoiceItem;

    let { upc, vendor_sku: vendorSku } = invoiceItem;

    let packString = '';

    let prepInstructions = [];
    if (!isEmpty(invoiceItem.prep_instructions)) {
      prepInstructions = invoiceItem.prep_instructions.split(',');
    }

    prepInstructions.forEach((key) => {
      key = key.replace(/\s+/g, '').toLowerCase();

      const value = ((packQuantity || 0) * (PREP_FEE_LIST[key] || 0));
      prepTotal += value;

      packString += `${upperFirst(key)}: ${formatValue(value)}\n`;
    });

    if (quantityInCase >= 2) {
      const packFee = ((quantity || 0) * 0.46);
      packString += `Pack: ${formatValue(packFee)}`;

      prepTotal += packFee;
    }

    upc = upc || '--';
    vendorSku = vendorSku || '--';

    if (invoiceItem.include_cost === false) {
      return {
        title,
        vendorSku: `${vendorSku}\n${upc}`,
        single: (single || 0),
        quantity: (quantity || 0),
        quantityInCase: (quantityInCase || 1),
        packString
      };
    }

    const totalPrice = ((costPrice || 0) * (single || 0));
    subTotal += totalPrice;

    return {
      title,
      vendorSku: `${vendorSku}\n${upc}`,
      single: (single || 0),
      quantity: (quantity || 0),
      quantityInCase: (quantityInCase || 1),
      packString,
      costPrice: formatValue(costPrice),
      totalPrice: formatValue(totalPrice)
    };
  });

  chargeList.forEach((charge) => {
    const { charge_type, units, unit_price } = charge;
    const total = (units || 0) * (unit_price || 0);

    if (units > 0) {
      mappedData.push({
        title: charge_type,
        quantity: units,
        costPrice: formatValue(unit_price),
        totalPrice: formatValue(total)
      });

      prepTotal += total;
    }
  })

  return [mappedData, subTotal, prepTotal];
}

const redrawPDF = ({ invoice, invoiceItems, chargeList }) => {
  const pdfDoc = new JsPDF('p', 'pt', 'letter');

  const minX = 25;
  const maxX = 585;
  const minY = 25;
  const maxY = 765;

  pdfDoc.setDrawColor(0);
  pdfDoc.setFillColor(69, 194, 233);
  pdfDoc.rect(25, 25, 561, 15, 'F');

  pdfDoc.setFillColor(245, 245, 245);
  pdfDoc.rect(25, 40, 561, 100, 'F');

  const imageDat = `data:image/png;base64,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`;

  pdfDoc.addImage(imageDat, 'PNG', 33, 67, 35, 25);

  pdfDoc.setFont('Times');
  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Daily Distro', 75, 75);
  pdfDoc.text('INVOICE', 450, 75);

  const created_at = moment(invoice.created_at).format('MMMM DD, YYYY');
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['7001 Anpesil Dr suite C5', 'North Bergen, NJ 07047, United States', '(347) 586-0271'], 75, 90);
  pdfDoc.text([created_at, invoice.name], 450, 90);

  pdfDoc.line(25, 175, 280, 175);
  pdfDoc.line(290, 175, 585, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BILL TO', 25, 170);
  pdfDoc.text('SHIP TO', 290, 170);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(invoice.bill_to, 25, 185);

  pdfDoc.text(invoice.shipment_id, 290, 185);
  pdfDoc.text(['Amazon', `Amazon ${invoice.fulfillment_center_id}`], 290, 195);

  let [mappedData, subTotal, prepTotal ] = getMappedInvoiceItems({ invoice, invoiceItems, chargeList });

  const columns = [
    { title: "Description", dataKey: "title"  },
    { title: "Vendor SKU\nUPC", dataKey: "vendorSku" },
    { title: "Pack Fees", dataKey: "packString" },
    { title: "Single", dataKey: "single" },
    { title: "PC", dataKey: "quantityInCase" },
    { title: "Shipped", dataKey: "quantity" },
    { title: "Price", dataKey: "costPrice" },
    { title: "Total", dataKey: "totalPrice" },
  ];

  const totalDataRows = invoiceItems.length;

  let tableHeight;
  pdfDoc.autoTable(columns, mappedData, {
    headStyles: { fillColor: [69, 194, 233] },
    margin: { left: 25, right: 25 },
    columnStyles: {
      'title': { cellWidth: 125 },
      'vendorSku': { cellWidth: 95 },
      'single': { cellWidth: 40 },
      'quantity': { cellWidth: 50 },
      'quantityInCase': { cellWidth: 30 },
      'costPrice': { cellWidth: 50 },
      'totalPrice': { cellWidth: 60 },
      'packString': { cellWidth: 110 },
    },
    startY: 230,
    styles: {
      overflow: 'linebreak',
      fontSize: 12,
      minCellHeight: 'auto',
      font: 'Times'
    },
    didParseCell(data) {
      if ((data.section === 'body')
            && (data.row.index >= totalDataRows)
              && (data.column.index === 0)) {
        data.cell.colSpan = 2;
      }

      if (data.section === 'body' && ['', undefined, null, NaN].includes(data.cell.raw)) {
        data.cell.styles.halign = 'center';
        data.cell.text = ['--']
      }
    },
    didDrawCell: function (hookData) {
      const row = hookData.row;
      tableHeight = (row.y + row.height);
    }
  });

  tableHeight += 20;
  pdfDoc.setFontSize(12);

  const aggregateColumnList = [
    'SUBTOTAL', 'DISCOUNT', 'SUBTOTAL LESS DISCOUNT', 'TAX RATE', 'TOTAL TAX', 'SHIPPING/HANDLING', 'PREP TOTAL'
  ];


  let subTotalLessDiscount = (subTotal - (invoice.discount || 0));
  let totalTax = ((invoice.tax_rate || 0) * subTotal * 0.01);
  const balanceDue = (subTotalLessDiscount + prepTotal + totalTax + (invoice.shipping_handling_fee || 0));

  subTotal = formatValue(subTotal);
  const discount = formatValue(invoice.discount);
  subTotalLessDiscount = formatValue(subTotalLessDiscount);
  const taxRate = `${(invoice.tax_rate || 0).toFixed(2)}%`;
  totalTax = formatValue(totalTax);
  const shippingHandlingFee = formatValue(invoice.shipping_handling_fee);
  prepTotal = formatValue(prepTotal);

  const aggregateValueList = [
    subTotal,
    discount,
    subTotalLessDiscount,
    taxRate,
    totalTax,
    shippingHandlingFee,
    prepTotal
  ];

  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Remarks / Payment Instructions: Credit Card', 25, tableHeight);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
  let i = 0;
  while(i < aggregateColumnList.length) {
    const key = aggregateColumnList[i];
    const value = aggregateValueList[i];

    pdfDoc.text(key, 510, tableHeight, 'right');
    pdfDoc.text(value, 535, tableHeight);

    tableHeight += 15;

    if (tableHeight >= maxY) {
      pdfDoc.addPage();
      tableHeight = 25;
    }

    i += 1;
  }

  pdfDoc.line(400, tableHeight, maxY, tableHeight);

  pdfDoc.setFontSize(15);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BALANCE DUE', 500, tableHeight+20, 'right');
  pdfDoc.text(formatValue(balanceDue), 525, tableHeight+20);

  pdfDoc.line(400, (tableHeight + 30), maxY, (tableHeight + 30));

  const previewPDF = pdfDoc.output('datauristring');
  return [pdfDoc, previewPDF];
}

class Grid extends React.Component {
  state = {
    showChargeModal: false
  }

  componentDidMount() {
    const { getInvoice } = this.props;
    getInvoice();
  }

  componentWillReceiveProps(nextProps, nextState) {
    if (!nextProps.fetching) {
      const { invoice, invoiceItems, chargeList } = nextProps;

      const [pdfDoc, previewPDF] = redrawPDF({ invoice, invoiceItems, chargeList });
      this.setState({ previewPDF });
      this.pdfDoc = pdfDoc;

      if (this.chargeGridApi) {
        this.chargeGridApi.setRowData(chargeList);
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
    const { id } = params.data;

    let isValueChanged = false;
    if (newValue) {
      newValue = parseInt(newValue, 10);
      oldValue = parseInt(oldValue, 10);

      if (newValue >= 0 && newValue !== oldValue) {
        params.data.pack_quantity = newValue;
        isValueChanged = true;

        updatePackQuantityOfInvoiceItem({
          id,
          packQuantity: newValue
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
      headerName: "Pack Quantity",
      field: "pack_quantity",
      width: 100,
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
    const { updateCostIncludedOfInvoiceItems } = this.props;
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
    if (value === '') value = 0;

    if (parseFloat(value) >= 0) {
      const payload = {};
      payload[key] = parseFloat(value);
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

  render() {
    const { previewPDF } = this.state;
    const { invoice, invoiceItems, chargeList } = this.props;

    return (
      <div style={{ height: '100%' }}>
        <Row gutter={16} style={{ height: '100%', backgroundColor: '#FAFAFA' }}>
          <Col span={13} style={{ height: '100%', overflowY: 'auto' }}>
            <PageHeader
              style={{ border: '1px solid rgb(235, 237, 240)', marginTop: '-9px', marginRight: '-20px', height:'56px' }}
              title="Invoice:"
              subTitle={<Input
                key='invoice_name'
                onChange={this.onInvoiceNameChange}
                value={invoice.name} />}
              extra={[
                 <Button key="chargeButton" onClick={this.showModal}>
                  <Icon type="plus-circle" />
                   Charge
                 </Button>,
                 <Button key="saveButton" type="primary" onClick={this.handleInvoiceUpdate}>
                  <Icon type="save" />
                   Save Changes
                 </Button>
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
              <Col span={12}>
                <Input
                  key='discount'
                  addonBefore="Discount: "
                  addonAfter="$"
                  onChange={(e) => this.handleInvoiceDataUpdate(e, 'discount')}
                  value={invoice.discount} />
              </Col>

              <Col span={12}>
                <Input
                  key='taxRate'
                  addonBefore="Tax Rate: "
                  addonAfter="%"
                  onChange={(e) => this.handleInvoiceDataUpdate(e, 'tax_rate')}
                  value={invoice.tax_rate} />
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
          </Col>
          <Col span={11} style={{ height: '100%', overflowY: 'auto' }}>
            <PageHeader
              style={{ border: '1px solid rgb(235, 237, 240)', marginTop: '-9px', backgroundColor: '#FAFAFA' }}
              title="PDF Preview"
              extra={[
                <Button key="downloadButton" onClick={this.downloadPDF}>
                 <Icon type="download" />
                  Download
                </Button>,
                // <Button key="emailButton" disabled onClick={this.emailPDF}>
                <Button key="emailButton" disabled>
                 <Icon type="mail" />
                  Email
                </Button>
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
      </div>
    );
  }
}

export default Grid;
