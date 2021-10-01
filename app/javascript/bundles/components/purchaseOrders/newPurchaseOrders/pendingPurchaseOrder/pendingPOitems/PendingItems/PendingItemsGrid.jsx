import React, { Component } from 'react'
import moment from 'moment'
import { PageHeader, Spin, Tooltip, Button, Tag, Popover, Popconfirm, Icon, notification, Input, Switch, Select } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round, findKey } from 'lodash';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";

import CreateShipmentModel from './createNewShipment/CreateNewShipmentModal';
import AddPOToShipmentModal from './createNewShipment/AddPOToShipmentModal';
import ShipmentContent from './ShipmentContent';
import RecipientFormModal from './RecipientFormModal';
import { wholeNumber } from '../../../../../../../utils/regex';
import { CONDITION_TYPE } from '../../../../../../constants/products'
import thirtyUpLabels from '../../../../../../../utils/utils';
import zebraLabels from '../../../../../../../utils/zebraLabels';

const { Group } = Input;
const { Option } = Select
library.add(faExclamationTriangle);

export default class AddToShipmentModal extends Component {
  state = {
    showCaseQuantity: true,
    isCreateShipmentModalOpen: false,
    selectedNode: {},
    isModalOpenAddToShipment: false,
    addingMultipleItemsIntoShipment: false,
    isRecipientModalOpen: false,
    labelTypeOptions: ['Own', 'Amazon', 'Mix'],
    disableAddAllRemainingItemsButton: false,
    case_pack: false,
    hiddenColumns: [
      { id: 'noOfBoxes', value: this.props?.poItems?.pendingPoIndex?.case_packed },
      { id: 'inABox', value: this.props?.poItems?.pendingPoIndex?.case_packed },
    ]
  }

  componentDidUpdate(prevProps) {
    if (prevProps?.poItems?.pendingPoIndex?.case_packed !== this.props.poItems?.pendingPoIndex?.case_packed) {
      const { poItems } = this.props;
      if (poItems?.pendingPoIndex?.case_packed) {
        this.columnApi?.setColumnVisible('case_quantity', true);
        this.state.hiddenColumns.forEach(({ id, value }) => {
          this.columnApi.setColumnVisible(id, true)
        })
        this.setState({ case_pack: true })
      } else {
        this.columnApi?.setColumnVisible('case_quantity', false);
        this.state.hiddenColumns.forEach(({ id, value }) => {
          this.columnApi.setColumnVisible(id, false)
        })
        this.setState({ case_pack: false })
      }
    }
  }

  columnDefinitions = [
    {
      colId: 'error',
      headerName: 'Reason',
      field: 'reason',
      width: 200,
      cellStyle: ({ value }) => {
        let style = {
          color: 'white'
        };

        if (value) {
          style = {
            ...style,
            backgroundColor: 'red',
            border: 'red 1px solid'
          }
        } else {
          style = {
            ...style,
            backgroundColor: '#2BAE66FF',
            border: '#2BAE66FF 1px solid'
          }
        }
        return style;
      },
      cellRenderer: ({ value }) => value || 'Status OK'
    }, {
      headerName: 'Product',
      children: [
        {
          headerName: 'Title',
          field: 'vendoritem.seller_sku.item_name',
          width: 270,
          cellRendererFramework: ({ data, value }) => {
            const { vendoritem } = data || {};
            const { vendorasin, vendortitle } = vendoritem || {};
            const { small_image, name } = vendorasin || {};
            return (
              <div>
                <Popover
                  content={<img src={small_image ? small_image : '/assets/no-image.png'} />}
                  trigger='hover'
                  placement='left'>
                  <img
                    style={{
                      marginRight: '10px',
                      width: '30px',
                      height: '30px'
                    }}
                    src={small_image ? small_image : '/assets/no-image.png'}
                  />
                </Popover>
                <Tooltip
                  title={name || value || vendortitle}
                  placement='left'>
                  {name || value || vendortitle}
                </Tooltip>
              </div>
            );
          }
        }, {
          headerName: 'ASIN',
          field: 'vendoritem.asin',
          width: 110,
          cellRendererFramework: ({ value }) =>
            <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
        }, {
          headerName: 'Vendor',
          field: 'vendoritem.vendor',
          width: 90,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Vendor SKU',
          field: 'vendoritem.vendorsku',
          width: 120,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'FNSKU',
          field: 'vendoritem.seller_sku.fnsku',
          width: 110,
          sortable: true
        }, {
          headerName: 'SKU Status',
          field: 'vendoritem.seller_sku.sku_status',
          width: 110,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Seller SKU',
          field: 'vendoritem.seller_sku.sku',
          width: 110,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }
      ]
    }, {
      headerName: 'Attached Shipment',
      width: 150,
      sortable: true,
      cellRendererFramework: ({ data }) => {
        const { inbound_shipment_items } = data;

        return inbound_shipment_items && inbound_shipment_items.length
          ? <Popover
            placement='left'
            content={<ShipmentContent {...data} />}>
            {inbound_shipment_items.length} <Icon type='bars' />
          </Popover>
          : <div>N/A</div>;
      }
    }, {
      headerName: 'Quantity',
      children: [{
        headerName: 'Order',
        width: 100,
        field: 'order_quantity',
        cellRenderer: ({ value }) => (value || 'N/A')
      }, {
        headerName: 'In Shipment',
        width: 100,
        field: 'in_shipment_quantity'
      }, {
        headerName: 'Remaining  Bundle',
        width: 100,
        field: 'quantity_available_for_shipment'
      }, {
        headerName: 'Case',
        width: 100,
        field: 'case_quantity',
        pinned: 'right',
        editable: (params) => {
          const { data } = params
          const { inbound_shipment_items } = data || {};
          if (inbound_shipment_items.length > 0) {
            notification.error({
              message: 'ERROR',
              description: 'Cannot Update Case Quantity shipments has been created',
              top: 65
            })
            return false
          }
          return true
        },
        cellStyle: ({ value }) => {
          const qty = value || null;
          if (qty < 2) {
            return {
              backgroundColor: '#ffcccb',
              border: 'red 1px solid'
            }
          }
        },
        cellRendererFramework: ({ data }) => {
          const { case_quantity, isCaseQtyUpdating } = data || {};
          const qty = case_quantity || null;
          return (
            <div>
              {case_quantity}
              <Icon type={isCaseQtyUpdating ? 'loading' : 'edit'} />
              {qty < 2
                && (
                  <Tooltip title='Please add Case Quantity otherwise you will not be able to print 2D and FBA Labels'>
                    <FontAwesomeIcon icon='exclamation-triangle' style={{ color: 'gray', marginLeft: '5px' }} />
                  </Tooltip>
                )}
            </div>
          );
        },
      }, {
        headerName: 'Bundle',
        field: 'bundle_quantity',
        width: 100,
        sortable: true,
        cellRenderer: ({ value }) => (value || 'N/A')
      }]
    },
    {
      headerName: 'To Shipment Quantity',
      children: [
        {
          headerName: 'No. of Bundles',
          width: 130,
          sortable: true,
          cellRenderer: ({ data }) => {
            const { case_quantity, order_quantity, bundle_quantity } = data || {};

            if (case_quantity > 1) {
              return 'N/A'
            }

            return (order_quantity / bundle_quantity);
          }
        },
        {
          colId: 'noOfBoxes',
          headerName: 'No. of Boxes',
          width: 130,
          sortable: true,
          cellRenderer: ({ data }) => {
            const { case_quantity, order_quantity } = data || {};

            if (case_quantity > 1) {
              return (order_quantity || 1) / (case_quantity || 1)
            }

            return 'N/A';
          }
        },
        {
          colId: 'inABox',
          headerName: 'In a Box',
          width: 100,
          sortable: true,
          cellRenderer: ({ data }) => {
            const { case_quantity, bundle_quantity } = data || {};

            if (case_quantity > 1) {
              return (case_quantity || 1) / (bundle_quantity || 1)
            }

            return 'N/A';
          }
        }
      ]
    },
    {
      headerName: 'Total Units',
      field: 'order_quantity',
      width: 100
    },
    {
      headerName: 'Item NO',
      field: 'vendoritem_id',
      width: 100
    },
    {
      headerName: 'Unit Cost',
      field: 'cost',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'SubTotal',
      width: 100,
      cellRenderer: ({ data }) => {
        const { cost, order_quantity } = data || {};
        return this.formatAmount(Number(cost) * Number(order_quantity))
      }
    },
    {
      headerName: 'UPC',
      field: 'vendoritem.upc',
      width: 120,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 120,
      cellRendererFramework: ({ node }) => {
        const { data } = node;
        const { id, quantity_available_for_shipment, inbound_shipment_items, case_quantity } = data || {};
        const { deleteGatedPo, getPoIndex, poItems } = this.props;
        const { pendingPoIndex } = poItems || {};
        const { id: poIndexId } = pendingPoIndex || {};

        const BtnDelete = () => (
          <Popconfirm
            placement="left"
            title="Do you want to Delete this Item?"
            disabled={!quantity_available_for_shipment}
            onConfirm={() => {
              deleteGatedPo({ poId: id }).then(({ isDeleted }) => {
                if (!isDeleted) return;
                getPoIndex({ poIndexId })
              })
            }}
            okText='Delete'
            okButtonProps={{
              type: 'danger',
              style: {
                backgroundColor: '#f5222d',
                color: '#fff'
              }
            }}>
            <Tooltip title='Delete'>
              <Button
                disabled={!quantity_available_for_shipment}
                type='danger'
                style={{
                  width: 35,
                  marginRight: 5
                }}
                icon='delete'
                size='small'
              />
            </Tooltip>

          </Popconfirm>
        );

        return (
          <div>
            <Group compact>
              <Tooltip title='Create Shipment'>
                <Button
                  disabled={!quantity_available_for_shipment}
                  icon='car'
                  onClick={() => this.openShipmentModal(node, case_quantity)}
                  style={{ width: 35 }}
                  size='small'>
                </Button>
              </Tooltip>
              {(!inbound_shipment_items || inbound_shipment_items.length == 0) && <BtnDelete />}
              <Popover
                placement='bottomLeft'
                trigger="click"
                content={
                  <Group>
                    <Button
                      type="primary"
                      size="small"
                      onClick={() => this.downloadLabelsHandler({ data, labelType: '30UP' })}
                    >
                      30 Up labels
                    </Button>
                    <Button
                      type="primary"
                      size="small"
                      onClick={() => this.downloadLabelsHandler({ data, labelType: 'ZEBRA' })}
                    >
                      Zebra Labels
                    </Button>
                  </Group>
                }

              >
                <Tooltip title="Download 30 Up Labels">
                  <Button
                    size="small"
                    icon="download"
                  // onClick={this.downloadLabelsHandler}
                  />
                </Tooltip>
              </Popover>
            </Group>
          </div>
        );
      }
    }
  ];

  downloadLabelsHandler = ({ data, labelType }) => {
    const { vendoritem, order_quantity, bundle_quantity } = data || {};
    const { seller_sku } = vendoritem || {};
    const { fnsku, item_name, full_name, company, prepinstruction, item_condition } = seller_sku || {}
    const { name } = company || {};

    const conditationKey = findKey(CONDITION_TYPE, ({ value }) => value == item_condition);
    const { label } = CONDITION_TYPE[conditationKey] || {};

    if (labelType == '30UP') {
      thirtyUpLabels({
        fnsku: (fnsku || 'N/A'),
        title: (item_name || 'N/A'),
        condition: (label || 'NEW'),
        expiryDate: moment.now(),
        packageQuantity: bundle_quantity,
        numberOfLabels: (order_quantity / bundle_quantity),
        username: (full_name || 'N/A'),
        companyName: (name || 'N/A'),
        prepInstruction: prepinstruction
      });
    } else {
      zebraLabels({
        fnsku: (fnsku || 'N/A'),
        title: (item_name || 'N/A'),
        condition: (label || 'NEW'),
        expiryDate: moment.now(),
        packageQuantity: bundle_quantity,
        numberOfLabels: (order_quantity / bundle_quantity),
        username: (full_name || 'N/A'),
        companyName: (name || 'N/A'),
        prepInstruction: prepinstruction
      });
    }
  }

  openShipmentModal = (node, case_quantity) => {
    const { pendingPoItemsHash, setSwitchValue, poItems } = this.props;
    const { pendingPoIndex } = poItems || {};
    if (pendingPoItemsHash?.switchValue && (!case_quantity || case_quantity <= 1)) {
      notification.error({
        message: 'ERROR',
        description: 'Cannot Create Shipment as the case Quantity is 0',
        top: 65
      });
      return
    }

    setSwitchValue(this.state.case_pack, pendingPoIndex?.id);

    this.setState({
      isModalOpenAddToShipment: true,
      selectedNode: node,
      addingMultipleItemsIntoShipment: false
    })

  }

  switchColumnDefinitionsHandler = (checked) => {
    const { setSwitchValue, poItems } = this.props || {};
    const { pendingPoIndex, pendingPos } = poItems || {}
    const { id } = pendingPoIndex || {};
    if (!checked) {
      this.setState({
        disableAddAllRemainingItemsButton: false
      })
      this.columnApi.setColumnVisible('case_quantity', false);
      this.state.hiddenColumns.forEach(({ id, value }) => {
        this.columnApi.setColumnVisible(id, false)
      })
      this.setState({ case_pack: false })
    } else {
      let disableAddRemainingItemsButton = pendingPos?.filter(ele => (!ele.case_quantity || ele.case_quantity <= 1))
      if (disableAddRemainingItemsButton.length > 0) {
        this.setState({ disableAddAllRemainingItemsButton: true })
      }
      this.setState({ case_pack: true })
      this.columnApi.setColumnVisible('case_quantity', true);
      this.state.hiddenColumns.forEach(({ id, value }) => {
        this.columnApi.setColumnVisible(id, true)
      })
    }
    setSwitchValue(checked, id);
  }

  handleOpenCreateShipmentModal = () => {
    this.setState({
      isCreateShipmentModalOpen: true,
      isModalOpenAddToShipment: false
    });
  }

  handleCloseCreateShipmentModal = () => {
    this.setState({ isCreateShipmentModalOpen: false });
  }

  handleCloseAddToShipmentModal = () => {
    this.setState({ isModalOpenAddToShipment: false });
  }

  gridReady = (params) => {
    const { poItems } = this.props || {};
    const { pendingPoIndex } = poItems;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;

    this.state.hiddenColumns.forEach(({ id, value }) => {
      this.columnApi.setColumnVisible(id, value)
    })

    this.columnApi.setColumnVisible('error', false);
  }

  handlePostGetPoIndex = () => {
    const { addIntoExistingShipment } = this.props;
    const { invalidItems = [] } = addIntoExistingShipment || {};

    const nodes = invalidItems.map(({ seller_sku, reason }) => {
      const node = this.gridApi.getRowNode(seller_sku);
      node.data.reason = reason;
      return node;
    });

    this.gridApi.refreshCells({ rowNodes: nodes });
    this.columnApi.setColumnVisible('error', true);
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  handleOnCellValueChanged = ({ colDef, oldValue, newValue, node }) => {
    const { updateCaseQty, poItems } = this.props;
    if (oldValue == newValue) {

      return
    };
    const { field } = colDef;
    const { data } = node;
    const { id, bundle_quantity, order_quantity } = data || {};

    if (!wholeNumber.test(newValue) || Number(newValue) <= 0) {
      Number(newValue) <= 0 ? notification.error({
        message: 'ERROR',
        description: 'Case Quantity Must be greater than 0',
        top: 65
      }) :
        notification.error({
          message: 'ERROR',
          description: 'Case Quantity Must be in Whole Number',
          top: 65
        })
      node.data[field] = oldValue;
      return this.gridApi.redrawRows({ rowNodes: [node] });
    }

    if ((Number(newValue) % bundle_quantity) > 0 || (order_quantity % Number(newValue)) > 0) {

      notification.error({
        message: 'UPDATE CASE QUANTITY',
        description: `Quantity must be divisible by ${bundle_quantity}(Case quantity) or ${order_quantity}(Order Quantity).`,
        top: '65'
      });

      node.data[field] = oldValue;
      return this.gridApi.redrawRows({ rowNodes: [node] });
    }

    node.data.isCaseQtyUpdating = true;
    this.gridApi.redrawRows({ rowNodes: [node] });

    updateCaseQty({
      id,
      key: field,
      value: newValue
    })
      .then(({ isUpdated }) => {
        if (!isUpdated) {
          node.data[field] = oldValue;
        }

        let disableAddRemainingItemsButton = poItems?.pendingPos?.filter(ele => (!ele.case_quantity || ele.case_quantity <= 1))
        if (disableAddRemainingItemsButton.length > 0) {
          this.setState({ disableAddAllRemainingItemsButton: true })
        }

        node.data.isCaseQtyUpdating = false;
        this.gridApi.redrawRows({
          rowNodes: [node]
        });
      });
  }

  showLabelStatus = () => {
    const { labelsStatus, labels_error_message } = this.props.poItems || {};

    if (labelsStatus === 'Error') {
      return (
        <Tooltip key="1a" title={labels_error_message}>
          <Tag
            key='1'
            color="red"
            style={{ marginRight: '0px' }}>
            <div style={{ maxWidth: '260px', textOverflow: 'ellipsis' }}>
              Labels Status:
              <b>{labelsStatus || 'N/A'}</b>
            </div>
          </Tag>
        </Tooltip>
      )
    } else if (labels_error_message) {
      return (
        <Tooltip key="1b" title={labels_error_message}>
          <Tag
            key='1'
            color="orange"
            style={{ marginRight: '0px' }}>
            <div style={{ maxWidth: '260px', textOverflow: 'ellipsis' }}>
              Labels Status:
              <b>{labelsStatus || 'N/A'}</b>
            </div>
          </Tag>
        </Tooltip>
      )
    }

    return (
      <Tag
        key='1'
        style={{ marginRight: '0px' }}>
        <div style={{ maxWidth: '260px', textOverflow: 'ellipsis' }}>
          Labels Status:
        <b>{labelsStatus || 'N/A'}</b>
        </div>
      </Tag>);
  }

  render() {
    const { poItems, getLabelStatus } = this.props;
    const { pendingPos, fetching, pendingPoIndex, fetchingStatus } = poItems || {};
    const { inbound_shipments, id, po_code, po_name, case_packed } = pendingPoIndex || {};
    let emptyCasedItems = pendingPos?.filter(ele => (!ele.case_quantity || ele.case_quantity <= 1))
    let totalRemaining = 0;
    pendingPos?.forEach(({ quantity_available_for_shipment }) => {
      totalRemaining = totalRemaining + quantity_available_for_shipment
    });

    return (
      <div style={{ height: '100%' }}>
        <PageHeader
          title="Pending PO Items"
          subTitle={po_code || po_name}
          extra={[
            <Switch
              checkedChildren='Case Packed'
              unCheckedChildren='Loose Packed'
              checked={this.state.case_pack}
              disabled={case_packed !== null && inbound_shipments?.length > 0}
              onChange={(checked, event) => this.switchColumnDefinitionsHandler(checked)}
              style={{ marginRight: '0.2rem' }}
            />,
            this.showLabelStatus(),
            <Button
              key="2"
              disabled={!inbound_shipments || !inbound_shipments.length}
              shape='circle-outline'
              icon={fetchingStatus ? 'loading' : 'sync'}
              size='small'
              onClick={() => getLabelStatus({ poIndexId: id })}
            />,
            <Button
              disabled={!inbound_shipments || !inbound_shipments.length}
              key="3"
              size='small'
              onClick={() => this.setState({ isRecipientModalOpen: true })}
              type='primary'>
              Send Labels
            </Button>,
            <Button
              key="4"
              size='small'
              disabled={(case_packed && emptyCasedItems.length > 0) || !(totalRemaining > 0) || !inbound_shipments || !inbound_shipments.length || this.state.disableAddAllRemainingItemsButton}
              type='primary'
              onClick={() => this.setState({ isModalOpenAddToShipment: true, addingMultipleItemsIntoShipment: true })}
              style={{ marginRight: '-25px' }}>
              Add All remaining items to Shipment
            </Button>
          ]}
        />
        <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
          <div className='ag-theme-balham' style={{ height: 'calc(100% - 60px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={pendingPos}
              rowHeight={30}
              getRowNodeId={({ vendoritem }) => vendoritem.seller_sku.sku}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              onCellValueChanged={this.handleOnCellValueChanged}
              defaultColDef={this.defaultColDef}
            />
          </div>
        </Spin>

        <CreateShipmentModel
          {...this.props}
          {...this.state}
          onClose={this.handleCloseCreateShipmentModal}
        />

        <AddPOToShipmentModal
          {...this.props}
          {...this.state}
          onClose={this.handleCloseAddToShipmentModal}
          openCreateShipmnetModal={this.handleOpenCreateShipmentModal}
          handlePostGetPoIndex={this.handlePostGetPoIndex}
        />

        <RecipientFormModal
          {...this.props}
          {...this.state}
          onClose={() => this.setState({ isRecipientModalOpen: false })}
        />
      </div>
    );
  }
}
