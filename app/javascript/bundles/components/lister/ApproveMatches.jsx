import React, { useEffect } from 'react';
import { PageHeader, Spin, Row, Col, Button, Pagination, Input, Tooltip, Icon, Select, Tag, Modal, } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;
const { Group } = Input
const { confirm } = Modal

const ApproveMatching = (props) => {
  let gridApi
  let columnApi;

  const { pagination, total, statuses, fetching, fetchingApprovedCount, approve_matches, getDataForApproveMatches, setPageNum, setPerPage, setStatus, changeStatusMatches, setKeywordFilter, getApprovedMatchesCount, approved_matches_count, getSuppliers, suppliers, setSupplierFilter } = props || {};

  useEffect(() => {
    getDataForApproveMatches();
    getApprovedMatchesCount();
    getSuppliers();
  }, [])

  const gridReady = (params) => {
    window.grid = params;
    gridApi = params.api;
    columnApi = params.columnApi;
  }

  const defaultColDef = {
    resizable: true
  }

  const columnDefinitions = [
    {
      headerName: 'UPC',
      width: 120,
      field: 'upc',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Source Type',
      width: 120,
      field: 'source_type',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Source Identifier',
      width: 135,
      field: 'source_path',
      cellRendererFramework: ({ value, data }) => {
        const { source_identifier } = data || {}
        return value ? <a href={`${value}`} target={'_blank'}>{source_identifier}</a> : 'N/A'
      }
    },
    {
      headerName: 'Source Matching Info',
      children: [
        {
          headerName: 'Brand',
          width: 100,
          field: 'source_matching_information.brand',
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Color',
          width: 100,
          field: 'source_matching_information.color',
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
      ]
    },
    {
      headerName: 'Destination Type',
      width: 135,
      field: 'destination_type',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Destination Identifier',
      width: 120,
      field: 'destination_path',
      cellRendererFramework: ({ value, data }) => {
        const { destination_identifier } = data || {}
        return value ? <a href={`${value}`} target={'_blank'}>{destination_identifier}</a> : 'N/A'
      }
    },
    {
      headerName: 'Destination Matching Info',
      children: [
        {
          headerName: 'Brand',
          field: 'destination_matching_information.brand',
          width: 100,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Color',
          field: 'destination_matching_information.color',
          width: 100,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }
      ]
    },
    {
      headerName: 'Catagory',
      width: 120,
      field: 'category',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Sub-Catagory',
      width: 120,
      field: 'sub_category',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Status',
      field: 'status',
      width: 140,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Actions',
      width: 200,
      pinned: 'right',
      cellRendererFramework: ({ node, data }) => {
        const { status, id } = data || {}

        return (

          status == 'DISAPPROVED_BY_USER' ?
            <Group>
              <Tag color="#FF4848">Disapproved</Tag>
            </Group>
          : 
          status == 'APPROVED_BY_USER' ? 
            <Group>
              <Tag color="#52c41a">Approved</Tag>
            </Group>
          : 
          <Group>
            <Tooltip title="Approve">
                <Button
                  type="success"
                  style={{ color: '#fff', background: '#52c41a' }}
                  onClick={() => makeApproveHandler({ id, is_approved: 'APPROVED_BY_USER' })}
                  size="small"
                >
                  Approve
                </Button>
              </Tooltip>
              <Tooltip title="Disapprove">
                <Button
                  type="success"
                  style={{ color: '#fff', background: '#FF4848' }}
                  size="small"
                  // onClick={() => makeDisapproveHandler({ id, is_approved: 'DISAPPROVED_BY_USER' })}
                  onClick={() => makeApproveHandler({ id, is_approved: 'DISAPPROVED_BY_USER' })}
                >
                  DisApprove
                </Button>
              </Tooltip>
          </Group>






          // status == 'PENDING' ?
          //   <Group>
          //     <Tooltip title="Approve">
          //       <Button
          //         type="success"
          //         style={{ color: '#fff', background: '#52c41a' }}
          //         onClick={() => makeApproveHandler({ id, is_approved: 'APPROVED_BY_USER' })}
          //         size="small"
          //       >
          //         Approve
          //       </Button>
          //     </Tooltip>
          //     <Tooltip title="Disapprove">
          //       <Button
          //         type="success"
          //         style={{ color: '#fff', background: '#FF4848' }}
          //         size="small"
          //         // onClick={() => makeDisapproveHandler({ id, is_approved: 'DISAPPROVED_BY_USER' })}
          //         onClick={() => makeApproveHandler({ id, is_approved: 'DISAPPROVED_BY_USER' })}
          //       >
          //         DisApprove
          //       </Button>
          //     </Tooltip>
          //   </Group> : status == 'DISAPPROVED_BY_USER' ?
          //     <Group>
          //       <Tag color="#FF4848">Disapproved</Tag>
          //     </Group>
          //     :
          //     <Group>
          //       <Tag color="#52c41a">Approved</Tag>
          //     </Group>
        )
      }

    }
  ]

  const setUPCFilter = _.debounce(({ target: { value } }) => {
    setKeywordFilter(value);
    getDataForApproveMatches()

  }, 1000)

  const makeApproveHandler = ({ id, is_approved }) => {
    confirm({
      okText: 'Yes',
      cancelText: 'No',
      title: is_approved == 'APPROVED_BY_USER' ? 'Are You Sure You want to Approve this match' : 'Are You Sure You want to Disapprove this match',
      onOk() {
        changeStatusMatches({ match_id: id, is_approved }).then(() => {
          getDataForApproveMatches();
          is_approved == 'APPROVED_BY_USER' && getApprovedMatchesCount();
        })
      },
      onCancel() {

      }
    })
  }

  const refreshGrid = () => {
    getDataForApproveMatches()
  }


  const onPageSizeChange = (current, per_page) => {
    setPerPage(per_page);
    setPageNum(1);
    getDataForApproveMatches();
  }

  const onPageChange = (pageNumber) => {
    setPageNum(pageNumber);
    getDataForApproveMatches()
  }

  const supplierChangeHandler = (value) => {
    setSupplierFilter(value)
    setPageNum(1)
    getDataForApproveMatches();
  }

  return (
    <div id="approve-matches" style={{ height: '100%', marginLeft: '-8px', marginRight: '-8px' }}>
      <PageHeader
        style={{ height: '54px' }}
        extra={
          <div
            style={{ display: 'flex', justifyContent: 'center' }}
          >
            <Select
              key="supplier"
              getPopupContainer={trigger => trigger.parentNode}
              placeholder="Select Supplier"
              style={{ width: '20rem', paddingRight: '5px' }}
              showSearch
              defaultValue="Homedepot"
              onChange={supplierChangeHandler}

            >
              {
                suppliers?.map(({ name }, index) => {
                  return <Option value={name} key={index}>{name}</Option>
                })
              }
            </Select>
            <Spin size='small' spinning={fetchingApprovedCount}>
              <div style={{ backgroundColor: '#1890ff', padding: '3px 20px', color: 'white', borderRadius: 8 }}>
                <span style={{ fontWeight: 'bold', fontSize: 'medium' }}>Total Matches Approved In Last 24 Hours: </span><span style={{ fontWeight: 'bolder', fontSize: 'large' }}>{approved_matches_count}</span>
              </div>
            </Spin>
          </div>
        }
      />

      <div style={{ height: 'calc(100% - 93px)', padding: '0 0.2rem' }}>
        <Spin tip="Loading ..." spinning={fetching}>
          <div className="ag-theme-balham" style={{ height: '100%' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={gridReady}
              deltaRowDataMode={true}
              animateRows={true}
              defaultColDef={defaultColDef}
              columnDefs={columnDefinitions}
              rowData={approve_matches}
              // rowData={[]}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
            />
          </div>
        </Spin>
      </div>
      <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
        <Row gutter={24}>
          <Col span={22}>

            <Pagination
              style={{ float: 'right' }}
              current={pagination.page_num}
              defaultPageSize={pagination.per_page ? pagination.per_page : 25}
              pageSizeOptions={['25', '50', '100']}
              showSizeChanger
              onShowSizeChange={onPageSizeChange}
              showQuickJumper
              total={total}
              onChange={onPageChange}
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            />
          </Col>
          <Col span={1}>
            <div>
              <Button onClick={refreshGrid} key='2' type='primary' icon='reload'></Button>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  )
}



export default ApproveMatching;