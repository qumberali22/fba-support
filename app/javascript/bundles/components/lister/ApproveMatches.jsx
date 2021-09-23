import React, { useEffect } from 'react';
import { PageHeader, Spin, Row, Col, Button, Pagination, Input, Tooltip, Icon, Select, Tag, Modal } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;
const { Group } = Input
const { confirm } = Modal

const ApproveMatching = (props) => {
  let gridApi
  let columnApi;

  const { pagination, total, statuses, fetching, approve_matches, getDataForApproveMatches, setPageNum, setPerPage, setStatus, changeStatusMatches, setKeywordFilter } = props || {};


  useEffect(() => {
    getDataForApproveMatches()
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
          status == 'PENDING' ?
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
            </Group> : status == 'DISAPPROVED_BY_USER' ?
              <Group>
                <Tag color="#FF4848">Disapproved</Tag>
              </Group>
              :
              <Group>
                <Tag color="#52c41a">Approved</Tag>
              </Group>
        )
      }

    }
  ]

  const setUPCFilter = _.debounce(({ target: { value } }) => {
    console.log('this is the value of event: ', value);
    setKeywordFilter(value);
    getDataForApproveMatches()

  }, 1000)

  const makeApproveHandler = ({ id, is_approved }) => {
    console.log('this is the fucking approve handler ', { id, is_approved });
    confirm({
      okText: 'Yes',
      cancelText: 'No',
      title: is_approved == 'APPROVED_BY_USER' ? 'Are You Sure You want to Approve this match' : 'Are You Sure You want to Disapprove this match',
      onOk() {
        changeStatusMatches({ match_id: id, is_approved }).then(() => {
          getDataForApproveMatches()
        })
      },
      onCancel() {

      }
    })
  }

  const makeDisapproveHandler = ({ id, is_approved }) => {
    console.log('this is the fucking Disapprove handler ', { id, is_approved })
    changeStatusMatches({ match_id: id, is_approved })
  }

  const refreshGrid = () => {
    getDataForApproveMatches()
  }


  const onPageSizeChange = (current, per_page) => {
    setPerPage(per_page);
    getDataForApproveMatches();
  }

  const onPageChange = (pageNumber) => {
    setPageNum(pageNumber);
    getDataForApproveMatches()
  }

  const statusChangeHandler = (value) => {
    setStatus(value);
    getDataForApproveMatches();
  }




  return (
    <div id="approve-matches" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        title="Approve Matches"
        style={{ height: '54px' }}
        extra={[
          <Select
            key='4'
            allowClear
            style={{ width: '20rem' }}
            placeholder='Select Status'
            optionFilterProp="label"
            onChange={statusChangeHandler}
            defaultValue={statuses[2]?.showName}
          >
            {
              statuses?.map(({ showName, value }) => {
                return <Option key={value} value={value} label={showName} >{showName}</Option>
              })
            }
          </Select>,
          <Input
            placeholder="Search UPC"
            style={{ width: '20rem', marginRight: 20 }}
            suffix={
              <Tooltip title="UPC">
                <Icon type="question-circle" />
              </Tooltip>
            }
            onChange={(e) => {
              e.persist();
              setUPCFilter(e)
            }}
          />
        ]}
      />

      <div style={{ height: 'calc(100% - 75px)', padding: '0 0.2rem' }}>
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