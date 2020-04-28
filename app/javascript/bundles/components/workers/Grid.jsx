import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Modal, Popconfirm, Form, Tag, Divider, Pagination, Range, Icon, PageHeader, Input, Row, Col, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import FormItem from 'antd/lib/form/FormItem';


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
    const { getWorkers } = this.props;
    getWorkers();
  }

  state = {
    isModalForWorkersOpen: false,
    workerEmail: null,
    workerFirstName: null,
    workerLastName: null,
    password: null
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  formatPercent = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  }

  clearLocalState = () => {
    this.setState({
      isModalForWorkersOpen: false,
      workerFirstName: '',
      workerLastName: '',
      workerEmail: ''
    })
  }
  columnDefinitions = [
    {
      headerName: 'Email',
      field: 'email',
      width: 300,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Name',
      field: 'full_name',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
            return value;
          }
          return 'N/A';
        }
    }, {
      headerName: 'Role',
      field: 'role.name',
      width: 180,
      cellRendererFramework: ({ value }) => {
        if (value){
          return (
            <div>
              <Tag color={value === 'Manager' ? 'red' : (value === 'Buyer' ? 'blue' : 'green')}>{value}</Tag>
            </div>
          );
        }
        return <div>N/A</div>;
      }
    }, {
      headerName: 'Sign Up At',
      field: 'created_at',
      width: 300,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('MMM, DD YYYY hh:mm:ss')
        }
        return 'N/A';
      }
    }, {
      headerName: 'Last Login At',
      field: 'last_sign_in_at',
      width: 300,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('MMM, DD YYYY hh:mm:ss')
        }
        return 'N/A';
      }
     }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getWorkers } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getWorkers();
  }

  addWorker = (e) => {
    const { createWorker, getWorkers } = this.props;
    const{  users } = this.props;
    e.preventDefault();
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        createWorker(
          values
        ).then(() => {
          this.clearLocalState();
          this.props.form.resetFields();
          getWorkers();
        });
      }
    });
  }


  onPageChange = (pageNumber) => {
    const { getWorkers, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getWorkers();
  }

  onSortChange = (params) => {
    const { setSortOptions, getWorkers } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getWorkers();
  }

  refreshGrid = () => {
    const { getWorkers } = this.props;
    getWorkers();
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getWorkers } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getWorkers();
  }, 1000)

  render() {
    const { pagination, total_records, users, fetching, form } = this.props;
    const { getFieldDecorator } = form;
    const { workerFirstName, workerLastName, workerEmail, password, isModalForWorkersOpen } = this.state;
 
    return (
      <div
        id="mainDivForWorkers"
        style={{ height: "100%", marginLeft: "-20px", marginRight: "-20px" }}
      >
        <PageHeader
          style={{ height: "54px" }}
          title="Workers"
          extra={[
            <Tooltip key="3" title="Add a new worker">
              <Button
                style={{ marginRight: 5 }}
                onClick={() => this.setState({ isModalForWorkersOpen: true })}
                icon="user-add"
                type="primary"
              >
                Worker
              </Button>
            </Tooltip>,
            <Input
              suffix={
                <Tooltip title="Search By Name/Email">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              key="4"
              onChange={(e) => {
                e.persist();
                this.onKeywordFilterChange(e);
              }}
              placeholder="Search ..."
              style={{ width: 250, marginRight: 5 }}
            />,
          ]}
        />
        <Spin tip="Loading..." spinning={fetching}>
          <div
            className="ag-theme-balham"
            style={{ height: "100%", padding: "10px" }}
          >
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection="multiple"
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={users}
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
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: "5px", marginBottom: "3px", height: "33px" }}>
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
                showTotal={(total, range) =>
                  `${range[0]}-${range[1]} of ${total} items`
                }
              />
            </Col>
            <Col span={1}>
              <div>
                <Button
                  onClick={this.refreshGrid}
                  key="2"
                  type="primary"
                  icon="reload"
                ></Button>
              </div>
            </Col>
          </Row>
        </div>
        <Modal
          width="50%"
          title="Add an Worker"
          visible={isModalForWorkersOpen}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.addWorker}
          okText={fetching ? "Adding" : "ADD"}
          okButtonProps={
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(workerEmail)
              ? { disabled: false }
              : { disabled: true }
          }
          onCancel={this.clearLocalState}
          cancelText="Close"
        >
          <div style={{ textAlign: "center" }}>
            <Form layout="vertical">
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item label="First Name">
                    {getFieldDecorator("first_name", {
                      rules: [
                        {
                          required: true,
                          max: 180,
                          type: "string",
                          message: "Enter a valid first name",
                        },
                      ],
                    })(
                      <Input style={{ marginBottom: 15, marginLeft: "5px" }} />
                    )}
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Last Name">
                    {getFieldDecorator("last_name", {
                      rules: [
                        {
                          required: true,
                          max: 180,
                          type: "string",
                          message: "Enter a valid last name",
                        },
                      ],
                    })(
                      <Input style={{ marginBottom: 15, marginLeft: "5px" }} />
                    )}
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item label="Email">
                    {getFieldDecorator("email", {
                      rules: [
                        {
                          required: true,
                          max: 180,
                          message: "Enter a valid email",
                          type: "regexp",
                          pattern: new RegExp(
                            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/
                          ),
                        },
                      ],
                    })(
                      <Input
                        style={{ marginBottom: 15, marginLeft: "5px" }}
                        onChange={({ target }) =>
                          this.setState({ workerEmail: target.value.trim() })
                        }
                      />
                    )}
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Password">
                    {getFieldDecorator("password", {
                      rules: [
                        {
                          required: true,
                          min: 6,
                          max: 180,
                          type: "string",
                          message: "Password must be minimum 6 characters",
                        },
                      ],
                    })(
                      <Input.Password
                        style={{ marginBottom: 15, marginLeft: "5px" }}
                      />
                    )}
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </div>
        </Modal>
      </div>
    );
  }
}
const workerForm = Form.create({ name: "add_worker_form" })(Grid);
export default workerForm;



